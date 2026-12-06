import { useMemo, useState, useSyncExternalStore } from "react"

import { useTranslations } from "@/contexts/PreferencesContext"
import type { CalculatorOptions } from "@/lib/scientific-calculator"
import { bases, allowsDigit, evaluateBase, formatBase, type Base } from "@/lib/scientific-base"
import { defaultData, normal, readData, regression, statRows, stats, statTypes, table, type CalculatorData, type StatType } from "@/lib/scientific-data"
import { evaluateMode, fail, formatComplex, formatScalar, ModeFailure, polynomial, readScalar, real, simultaneous, type Complex, type Mode, type ModeValue, type References, type Scalar } from "@/lib/scientific-modes"

import type { Choice, Panel } from "./AdvancedPanel"
import type { DeviceSettings } from "./CalculatorMenu"

const storageKey = "prepza.calcData"
const slots = ["A", "B", "C"] as const
type Slot = (typeof slots)[number]
type DataKind = "matrix" | "vector"
type Answer = { kind: "value"; value: ModeValue } | { kind: "base"; value: bigint } | { kind: "equations"; values: Complex[]; polynomial: boolean }
type Group = "sum" | "var" | "minMax" | "reg"
const symbolKeys = ["A", "B", "C", "D", "E", "F", "X", "Y", "M"]

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener)
  return () => window.removeEventListener("storage", listener)
}
function readStorage() {
  try { return localStorage.getItem(storageKey) } catch { return null }
}
function serverStorage() { return null }

function textFor(value: Scalar): string {
  if (value.exact?.symbol === undefined && value.exact) {
    const { n, d } = value.exact.coefficient
    return d === BigInt(1) ? String(n) : `${n}/${d}`
  }
  return String(value.n)
}

function tableKey(index: number) {
  return (["tableFunction", "tableSecond", "tableStart", "tableEnd", "tableStep"] as const)[index]
}

export function useAdvancedCalculator({ expression, options, settings, insert, clear, errorMessage }: {
  expression: string
  options: CalculatorOptions
  settings: DeviceSettings
  insert: (text: string) => void
  clear: () => void
  errorMessage: (message: string | null) => void
}) {
  const { t } = useTranslations()
  const raw = useSyncExternalStore(subscribe, readStorage, serverStorage)
  const original = useMemo(() => readData(raw), [raw])
  const [localData, setLocalData] = useState<CalculatorData | null>(null)
  const data = localData ?? original
  const [mode, setMode] = useState<Mode>("COMP")
  const [base, setBase] = useState<Base>("DEC")
  const [panel, setPanel] = useState<Panel | null>(null)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [previous, setPrevious] = useState<ModeValue>()
  const [decimal, setDecimal] = useState(false)
  const [polarOverride, setPolarOverride] = useState<boolean | null>(null)
  const [matrixAnswer, setMatrixAnswer] = useState<References["MatAns"]>()
  const [vectorAnswer, setVectorAnswer] = useState<References["VctAns"]>()
  const [statCursor, setStatCursor] = useState(0)
  const [baseAnswer, setBaseAnswer] = useState<bigint | undefined>()
  const [tableInputs, setTableInputs] = useState(["", "", "1", "5", "1"])

  const format = (value: Scalar) => formatScalar(value, settings, decimal)

  function persist(next: CalculatorData) {
    setLocalData(next)
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* Retain in memory. */ }
  }

  function guard(action: () => void) {
    errorMessage(null)
    try {
      action()
    } catch (error) {
      if (!(error instanceof ModeFailure)) throw error
      const message = error.reason === "syntax" ? t("device.syntaxError")
        : error.reason === "dimension" ? t("device.dimension")
        : error.reason === "noSolution" ? t("device.none")
        : error.reason === "infinite" ? t("device.infinite") : null
      errorMessage(message && (error.reason === "noSolution" || error.reason === "infinite")
        ? `${t("device.mathError")} · ${message}`
        : message ?? t("device.mathError"))
    }
  }

  function menu(title: string, choices: Choice[]) {
    setPanel({ kind: "menu", title, choices: choices.map(({ label, select }) => ({ label, select: () => guard(select) })) })
  }

  function closePanel() {
    setPanel(null)
    setAnswer(null)
    errorMessage(null)
  }

  function insertValue(text: string) {
    setPanel(null)
    insert(text)
  }

  function ask(title: string, text: string, confirm: (value: string) => void, optional = false) {
    setPanel({ kind: "prompt", title, text, fresh: true, confirm, optional })
  }

  function record(next: Answer) {
    setPanel(null)
    setDecimal(false)
    setPolarOverride(null)
    setAnswer(next)
    if (next.kind === "value") {
      setPrevious(next.value)
      if (next.value.type === "matrix") setMatrixAnswer(next.value.m)
      if (next.value.type === "vector") setVectorAnswer(next.value.v)
    }
  }

  function tableWizard(defaults: string[], index = 0) {
    ask(t(`device.${tableKey(index)}`), defaults[index], (text) => {
      const next = defaults.map((value, i) => i === index ? text : value)
      if (!index && !text.trim()) fail("syntax")
      if (index < 4) {
        tableWizard(next, index + 1)
        return
      }
      const [f, g, start, end, step] = next
      const rows = table(f, g, readScalar(start, options).n, readScalar(end, options).n, readScalar(step, options).n, options)
      setTableInputs(next)
      setPanel({
        kind: "results", title: "TABLE", columns: g.trim() ? ["X", "f(X)", "g(X)"] : ["X", "f(X)"],
        rows: rows.map((row) => [
          format(real(row.X)), row.f ? format(row.f) : t("device.tableError"),
          ...(row.g !== undefined ? [row.g ? format(row.g) : t("device.tableError")] : []),
        ]),
        edit: () => tableWizard(next),
      })
    }, index === 1)
  }

  function openStatGrid(current = data.stat, cursor = statCursor) {
    const paired = current.type !== "1-VAR"
    const frequency = settings.frequency
    const columns = ["X", ...(paired ? ["Y"] : []), ...(frequency ? [t("device.frequencyShort")] : [])]
    const limit = frequency ? 20 : paired ? 30 : 40
    const cells = Array.from({ length: limit }, (_, i) => [
      current.rows[i]?.[0] ?? "",
      ...(paired ? [current.rows[i]?.[1] ?? ""] : []),
      ...(frequency ? [current.rows[i]?.[2] ?? ""] : []),
    ])
    setPanel({ kind: "grid", target: "stat", title: current.type, columns, cells, selected: Math.min(cursor, limit * columns.length - 1), fresh: true })
  }

  function statisticalType() {
    menu(t("device.modeType"), statTypes.map((type) => ({ label: type, select: () => selectStatType(type) })))
  }

  function selectStatType(type: StatType) {
    if (type === data.stat.type) {
      openStatGrid()
      return
    }
    function change() {
      const stat = { type, rows: [] }
      persist({ ...data, stat })
      setStatCursor(0)
      openStatGrid(stat, 0)
    }
    if (!data.stat.rows.some((row) => row.some((cell) => cell.trim()))) change()
    else menu(t("device.confirmStat"), [
      { label: t("device.yes"), select: change },
      { label: t("device.cancel"), select: statisticalType },
    ])
  }

  function statEdit() {
    const count = settings.frequency ? 20 : data.stat.type === "1-VAR" ? 40 : 30
    const columns = (data.stat.type === "1-VAR" ? 1 : 2) + Number(settings.frequency)
    const index = Math.floor(statCursor / columns)
    function update(action: "insert" | "delete" | "clear") {
      const rows = [...data.stat.rows]
      if (action === "insert") {
        while (rows.length < index) rows.push([])
        if (rows.length >= count && rows[count - 1].some(Boolean)) fail("math")
        rows.splice(index, 0, [])
      } else if (action === "delete") rows.splice(index, 1)
      const stat = { ...data.stat, rows: action === "clear" ? [] : rows.slice(0, count) }
      persist({ ...data, stat })
      openStatGrid(stat, action === "clear" ? 0 : statCursor)
    }
    menu(t("device.modeEdit"), [
      { label: t("device.insertRow"), select: () => update("insert") },
      { label: t("device.deleteRow"), select: () => update("delete") },
      { label: t("device.deleteAll"), select: () => update("clear") },
    ])
  }

  function statValues(group: Group) {
    const rows = statRows(data.stat, settings.frequency, options)
    const title = t(`device.mode${({ sum: "Sum", var: "Var", minMax: "MinMax", reg: "Reg" } as const)[group]}`)
    if (group === "reg") {
      const fit = regression(rows, data.stat.type)
      const choices = Object.entries(fit).flatMap(([name, value]) => typeof value === "object"
        ? [{ label: name, select: () => insertValue(`(${textFor(value)})`) }] : [])
      choices.push(
        { label: "ŷ", select: () => ask("ŷ(X)", "", (text) => insertValue(`(${textFor(fit.predict(readScalar(text, options).n))})`)) },
        { label: "x̂", select: () => ask("x̂(Y)", "", (text) => insertValue(`(${textFor(fit.estimate(readScalar(text, options).n))})`)) },
      )
      menu(title, choices)
    } else {
      const values = stats(rows, data.stat.type).measures.filter((value) => value.group === group)
      menu(title, values.map(({ symbol, value }) => ({ label: symbol, select: () => insertValue(`(${textFor(value)})`) })))
    }
  }

  function distributions() {
    menu(t("device.modeDistr"), (["P", "Q", "R", "t"] as const).map((kind) => ({
      label: kind === "t" ? "→t" : `${kind}(t)`,
      select: () => ask(kind === "t" ? "→t" : `${kind}(t)`, "0", (value) => insertValue(`(${textFor(normal(kind, readScalar(value, options).n))})`)),
    })))
  }

  function statMenu() {
    menu("STAT", [
      { label: t("device.modeType"), select: statisticalType },
      { label: t("device.modeData"), select: () => openStatGrid() },
      { label: t("device.modeEdit"), select: statEdit },
      { label: t("device.modeSum"), select: () => statValues("sum") },
      { label: t("device.modeVar"), select: () => statValues("var") },
      { label: t("device.modeMinMax"), select: () => statValues("minMax") },
      data.stat.type === "1-VAR" ? { label: t("device.modeDistr"), select: distributions } : { label: t("device.modeReg"), select: () => statValues("reg") },
    ])
  }

  function expressionMenu(title: string, keys: [string, string][]) {
    menu(title, keys.map(([label, text]) => ({ label, select: () => insertValue(text) })))
  }

  function complexMenu() {
    menu("CMPLX", [
      ...["arg", "Conjg", "Re", "Im"].map((name) => ({ label: name, select: () => insertValue(name + "(") })),
      { label: "▶r∠θ", select: () => convertComplex(true) },
      { label: "▶a+bi", select: () => convertComplex(false) },
    ])
  }

  function convertComplex(polar: boolean) {
    if (!answer) evaluateExpression()
    else setPanel(null)
    setPolarOverride(polar)
  }

  function baseMenu() {
    expressionMenu("BASE-N", [
      ["d", "d"], ["h", "h"], ["b", "b"], ["o", "o"], ["Neg", "Neg("], ["Not", "Not("],
      ["and", " and "], ["or", " or "], ["xor", " xor "], ["xnor", " xnor "],
    ])
  }

  function dataGrid(kind: DataKind, id: Slot, dimensions?: [number, number]) {
    const matrix = kind === "matrix"
    const stored = matrix ? data.matrices[id] : [data.vectors[id]]
    const cells = dimensions
      ? Array.from({ length: dimensions[0] }, (_, i) => Array.from({ length: dimensions[1] }, (_, j) => stored[i]?.[j] ?? "0"))
      : stored
    if (!cells.length || !cells[0]?.length) {
      dimension(kind, id)
      return
    }
    setPanel({
      kind: "grid", target: kind, id, title: `${matrix ? "Mat" : "Vct"}${id}`,
      columns: cells[0].map((_, i) => String(i + 1)), cells, selected: 0, fresh: true,
    })
    if (dimensions) saveGrid(kind, id, cells)
  }

  function dimension(kind: DataKind, id: Slot) {
    const sizes = kind === "matrix" ? [1, 2, 3] : [2, 3]
    menu(t(kind === "matrix" ? "device.rows" : "device.size"), sizes.map((size) => ({
      label: String(size),
      select: () => kind === "matrix"
        ? menu(t("device.columns"), sizes.map((columns) => ({ label: String(columns), select: () => dataGrid(kind, id, [size, columns]) })))
        : dataGrid(kind, id, [1, size]),
    })))
  }

  function dataMenu(kind: DataKind) {
    const prefix = kind === "matrix" ? "Mat" : "Vct"
    const pick = (edit: boolean) => menu(t(edit ? "device.modeData" : "device.dimensionMenu"), slots.map((id) => ({
      label: prefix + id, select: () => edit ? dataGrid(kind, id) : dimension(kind, id),
    })))
    const functions = kind === "matrix" ? ["Det", "Trn", "Identity"] : ["Dot", "Abs", "Angle", "UnitV"]
    menu(kind.toUpperCase(), [
      { label: t("device.dimensionMenu"), select: () => pick(false) },
      { label: t("device.modeData"), select: () => pick(true) },
      ...[...slots, "Ans"].map((id) => ({ label: prefix + id, select: () => insertValue(prefix + id) })),
      ...functions.map((name) => ({ label: name, select: () => insertValue(name + "(") })),
    ])
  }

  function eqnMenu() {
    menu(t("device.equations"), (["sim2", "sim3", "poly2", "poly3"] as const).map((kind) => ({
      label: t(`device.${kind}`),
      select: () => {
        const dimensions = kind.endsWith("2") ? 2 : 3
        const poly = kind.startsWith("poly")
        const columns = poly ? ["a", "b", "c", "d"].slice(0, dimensions + 1)
          : ["x", "y", "z"].slice(0, dimensions).concat("=")
        setPanel({ kind: "grid", title: t(`device.${kind}`), columns, cells: Array.from({ length: poly ? 1 : dimensions }, () => columns.map(() => "")), selected: 0, fresh: true, target: "eqn", id: kind, dimensions })
      },
    })))
  }

  function chooseMode(next: Mode) {
    clear()
    errorMessage(null)
    setMode(next)
    setPanel(null)
    setAnswer(null)
    setPrevious(undefined)
    setDecimal(false)
    setPolarOverride(null)
    if (next === "BASE-N") { setBase("DEC"); setBaseAnswer(undefined) }
    if (next === "STAT") statisticalType()
    if (next === "TABLE") { setTableInputs(["", "", "1", "5", "1"]); tableWizard(["", "", "1", "5", "1"]) }
    if (next === "EQN") eqnMenu()
  }

  function saveGrid(target: "stat" | DataKind, id: Slot | undefined, cells: string[][]) {
    if (target === "matrix" && id) persist({ ...data, matrices: { ...data.matrices, [id]: cells } })
    if (target === "vector" && id) persist({ ...data, vectors: { ...data.vectors, [id]: cells[0] } })
    if (target === "stat") {
      const paired = data.stat.type !== "1-VAR"
      const rows = cells.map((row, i) => [
        row[0], paired ? row[1] : "", settings.frequency ? row[paired ? 2 : 1] : data.stat.rows[i]?.[2] ?? "",
      ])
      const last = rows.findLastIndex((row) => row.some(Boolean))
      persist({ ...data, stat: { ...data.stat, rows: rows.slice(0, last + 1) } })
    }
  }

  function selectCell(index: number) {
    if (panel?.kind !== "grid" || panel.selected === index) return
    setPanel({ ...panel, selected: index, fresh: true })
    if (panel.target === "stat") setStatCursor(index)
  }

  function onArrow(row: number, col: number) {
    if (panel?.kind !== "grid") return
    const columns = panel.columns.length
    const r = Math.floor(panel.selected / columns)
    const c = panel.selected % columns
    selectCell(Math.max(0, Math.min(panel.cells.length - 1, r + row)) * columns + Math.max(0, Math.min(columns - 1, c + col)))
  }

  function changeText(text: string) {
    const value = text.replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6))
    errorMessage(null)
    if (panel?.kind === "prompt") {
      if (value.length <= 512) setPanel({ ...panel, text: value, fresh: false })
    } else if (panel?.kind === "grid" && value.length <= 80) {
      const width = panel.columns.length
      const row = Math.floor(panel.selected / width), col = panel.selected % width
      const cells = panel.cells.map((items, i) => i === row ? items.map((item, j) => j === col ? value : item) : items)
      setPanel({ ...panel, cells, fresh: false })
      if (panel.target !== "eqn") saveGrid(panel.target, panel.id as Slot | undefined, cells)
    }
  }

  function finishGrid() {
    if (panel?.kind !== "grid") return
    guard(() => {
      if (panel.target === "eqn") {
        const numbers = panel.cells.map((row) => row.map((text) => readScalar(text, options)))
        const poly = panel.id?.startsWith("poly") ?? false
        const values = poly ? polynomial(numbers[0])
          : simultaneous(numbers.map((row) => row.slice(0, -1)), numbers.map((row) => row.at(-1)!)).map((re) => ({ re, im: real(0) }))
        record({ kind: "equations", values, polynomial: poly })
      } else if (panel.target === "stat") statMenu()
      else setPanel(null)
    })
  }

  function enterPanel() {
    if (panel?.kind === "prompt") guard(() => panel.confirm(panel.text))
    if (panel?.kind === "grid") guard(() => {
      const index = panel.selected
      const width = panel.columns.length
      const text = panel.cells[Math.floor(index / width)][index % width]
      if (text.trim()) readScalar(text, options)
      if (index + 1 < panel.cells.length * width) selectCell(index + 1)
      else finishGrid()
    })
  }

  function references(): References {
    const refs: References = { MatAns: matrixAnswer, VctAns: vectorAnswer }
    for (const id of slots) {
      if (mode === "MATRIX" && expression.includes("Mat" + id) && data.matrices[id].length) refs["Mat" + id] = data.matrices[id].map((row) => row.map((text) => readScalar(text, options)))
      if (mode === "VECTOR" && expression.includes("Vct" + id) && data.vectors[id].length) refs["Vct" + id] = data.vectors[id].map((text) => readScalar(text, options))
    }
    return refs
  }

  function evaluateExpression(targetBase = base, inputBase = base) {
    if (!expression.trim()) { setPanel(null); return }
    if (mode === "BASE-N") {
      // Preserve the entered radix when changing only the output base.
      const previous = baseAnswer ?? BigInt(0)
      const source = expression.replace(/Ans/g, () => previous < BigInt(0) ? `(-d${-previous})` : `(d${previous})`)
      const value = evaluateBase(source, inputBase)
      setBase(targetBase)
      setBaseAnswer(value)
      record({ kind: "base", value })
    } else if (mode === "CMPLX" || mode === "MATRIX" || mode === "VECTOR") {
      record({ kind: "value", value: evaluateMode(expression, mode, options, references(), previous) })
    }
  }

  function handleKey(key: string): boolean {
    const shortcuts: Record<string, Mode> = { stat: "STAT", cmplx: "CMPLX", base: "BASE-N", matrix: "MATRIX", vector: "VECTOR" }
    const shortcut = shortcuts[key]
    if (shortcut) {
      if (shortcut !== mode) chooseMode(shortcut)
      if (shortcut === "STAT" && mode === "STAT") {
        if (panel?.kind === "grid") setStatCursor(panel.selected)
        statMenu()
      }
      if (shortcut === "CMPLX") complexMenu()
      if (shortcut === "BASE-N") baseMenu()
      if (shortcut === "MATRIX" || shortcut === "VECTOR") dataMenu(shortcut === "MATRIX" ? "matrix" : "vector")
      return true
    }
    if ((key === "angleSign" || key === "imaginary") && mode !== "CMPLX") {
      errorMessage(t("device.useComplex"))
      return true
    }
    if (mode === "COMP") return false
    if (key === "angleSign" || key === "imaginary") { insert(key === "imaginary" ? "i" : "∠"); return true }
    if (key === "clear" && panel) { closePanel(); return true }
    if (panel?.kind === "menu" && /^[1-9]$/.test(key)) { panel.choices[Number(key) - 1]?.select(); return true }
    if (panel?.kind === "grid" || panel?.kind === "prompt") {
      if (key === "=") enterPanel()
      else if (key === "backspace") changeText("")
      else {
        const text = panel.kind === "prompt" ? panel.text : panel.cells[Math.floor(panel.selected / panel.columns.length)][panel.selected % panel.columns.length]
        if (key === "negative" || /^[0-9.+*/()-]$/.test(key) || symbolKeys.includes(key)) {
          changeText((panel.fresh ? "" : text) + (key === "negative" ? "-" : key))
        }
      }
      return true
    }
    if (key === "format" && answer) { setDecimal(!decimal); return true }
    if (panel) return true
    if (key === "clear") { setAnswer(null); return false }
    if (key === "=") {
      if (mode === "TABLE") tableWizard(tableInputs)
      else if (mode === "EQN") eqnMenu()
      else if (mode !== "STAT" && !answer) guard(() => evaluateExpression())
      return mode !== "STAT"
    }
    if (mode === "BASE-N") {
      if (key.startsWith("base:")) {
        const next = bases.find((item) => item === key.slice(5))
        if (next) guard(() => {
          if (answer?.kind === "base") setBase(next)
          else if (expression.trim()) evaluateExpression(next, base)
          else setBase(next)
        })
        return true
      }
      if (/^[0-9A-F]$/.test(key)) {
        const prefix = answer ? undefined : /(?:^|[^0-9A-Fdhbo])([dhbo])[0-9A-F]*$/.exec(expression)?.[1]
        const radix = prefix === "d" ? "DEC" : prefix === "h" ? "HEX" : prefix === "b" ? "BIN" : prefix === "o" ? "OCT" : base
        if (!allowsDigit(key, radix)) errorMessage(t("device.digitError"))
        else insert(key)
        return true
      }
    }
    return false
  }

  const answerPanel: Panel | null = answer?.kind === "equations" ? {
    kind: "results", title: "EQN",
    rows: answer.values.map((value, index) => [
      answer.polynomial ? answer.values.length === 1 ? "x=" : `x${index + 1}=` : ["x=", "y=", "z="][index],
      formatComplex(value, settings.angle, settings, settings.polar && Boolean(value.im.n), decimal),
    ]),
    edit: eqnMenu,
  } : answer?.kind === "value" && answer.value.type !== "complex" ? {
    kind: "results", title: answer.value.type === "matrix" ? "MatAns" : "VctAns",
    rows: answer.value.type === "matrix" ? answer.value.m.map((row) => row.map(format)) : [answer.value.v.map(format)],
  } : null
  const screen = answer?.kind === "base" ? {
    text: formatBase(answer.value, base),
    coordinate: bases.filter((other) => other !== base).map((other) => `${other} ${formatBase(answer.value, other)}`).join(" · "),
  } : answer?.kind === "value" && answer.value.type === "complex" ? {
    text: formatComplex(answer.value.z, settings.angle, settings, mode === "CMPLX" && (polarOverride ?? settings.polar), decimal),
  } : null

  return {
    mode, base, panel: panel ?? answerPanel, screen, hasResult: Boolean(answer), chooseMode,
    handleKey, onArrow, onCell: selectCell, onText: changeText, onEnter: enterPanel, onClose: closePanel, onCalculate: finishGrid,
    clearOutput: () => setAnswer(null),
    resetData: () => persist(defaultData),
  }
}
