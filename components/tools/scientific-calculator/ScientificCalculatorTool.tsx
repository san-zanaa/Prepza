"use client"

import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { useTranslations } from "@/contexts/PreferencesContext"
import { getTool } from "@/data/tools"
import {
  convertAngle,
  engineeringNotation,
  evaluate,
  expressionVariables,
  solveEquation,
  formatDeviceNumber,
  formatDms,
  formatResult,
  maxExpressionLength,
  updateVariable,
  variableNames,
  type AngleMode,
  type Calculation,
  type CalculatorError,
  type Evaluation,
  type Variable,
  type Variables,
} from "@/lib/scientific-calculator"
import {
  deleteBefore,
  emptyEditor,
  exitSlot,
  insertTemplate,
  insertConstant,
  insertText,
  isMathTree,
  loadExpression,
  moveCaret,
  moveSlot,
  templateText,
  type Caret,
  type MathEditor,
  type MathNode,
  type Template,
} from "@/lib/scientific-editor"
import { formatExact, isDisplayExact } from "@/lib/scientific-exact"
import { randomDecimal } from "@/lib/scientific-numerics"
import { conversions } from "@/lib/scientific-reference"

import { AdvancedPanel } from "./AdvancedPanel"
import { useAdvancedCalculator } from "./useAdvancedCalculator"
import { modeNames } from "@/lib/scientific-modes"
import { CalculatorDisplay, type ScreenResult } from "./CalculatorDisplay"
import {
  CalculatorFeatureMenu,
  CalculatorValuePrompt,
  type Feature,
} from "./CalculatorFeatureMenu"
import { CalculatorHistory } from "./CalculatorHistory"
import { CalculatorKeypad, type Modifier } from "./CalculatorKeypad"
import {
  CalculatorMenu,
  defaultSettings,
  type DeviceSettings,
  type Menu,
} from "./CalculatorMenu"

const tool = getTool("scientific-calculator")
const historyKey = "prepza.scientificCalcHistory"
const angleKey = "prepza.scientificCalcAngle"
const settingsKey = "prepza.calcSetup"
const variablesKey = "prepza.calcVars"
const historyLimit = 20

type Success = Extract<Evaluation, { ok: true }>
type HistoryEntry = Calculation & { nodes?: MathNode[] }
type Prompt = {
  kind: "calc" | "solve"
  remaining: Variable[]
  text: string
  fresh: boolean
  invalid?: CalculatorError
}
type ExtraResult = { unit?: string; residual?: number; fixed?: string }
type DisplayMode = "normal" | "alternate" | "dms" | { engineering: number }

const keyVariables: Partial<Record<string, Variable>> = {
  negative: "A",
  dms: "B",
  hyp: "C",
  sin: "D",
  cos: "E",
  tan: "F",
  ")": "X",
  format: "Y",
  "M+": "M",
}
const templates = [
  "fraction",
  "mixed",
  "root",
  "cubeRoot",
  "power",
  "nthRoot",
  "logBase",
  "reciprocal",
  "integral",
  "derivative",
  "sigma",
] as const satisfies readonly Template[]
const functions = [
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "abs",
  "log",
  "ln",
  "Pol",
  "Rec",
  "Rnd",
]

function subscribeStorage(listener: () => void) {
  window.addEventListener("storage", listener)
  return () => window.removeEventListener("storage", listener)
}

function readSaved(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Keep the calculator usable in this tab even without storage.
  }
}

function readHistory() {
  return readSaved(historyKey)
}
function readAngle() {
  return readSaved(angleKey)
}
function readSettings() {
  return readSaved(settingsKey)
}
function readVariables() {
  return readSaved(variablesKey)
}
function serverStorage() {
  return null
}

function parseHistory(raw: string | null): HistoryEntry[] {
  try {
    const data: unknown = JSON.parse(raw ?? "[]")
    if (!Array.isArray(data)) return []
    return data
      .flatMap((entry): HistoryEntry[] => {
        if (
          !entry ||
          typeof entry.expression !== "string" ||
          entry.expression.length > maxExpressionLength ||
          typeof entry.result !== "string" ||
          !/^-?\d+(?:\.\d+)?(?:e[+-]?\d{1,3})?$/.test(entry.result)
        )
          return []
        return [
          {
            expression: entry.expression,
            result: entry.result,
            nodes: isMathTree(entry.nodes) ? entry.nodes : undefined,
          },
        ]
      })
      .slice(0, historyLimit)
  } catch {
    return []
  }
}

function parseVariables(raw: string | null): Variables {
  try {
    const stored = JSON.parse(raw ?? "{}")
    return Object.fromEntries(
      variableNames.flatMap((name) =>
        Number.isFinite(stored?.[name]) ? [[name, stored[name]]] : []
      )
    )
  } catch {
    return {}
  }
}

function parseSettings(
  raw: string | null,
  angle: string | null
): DeviceSettings {
  const settings = { ...defaultSettings }
  if (angle === "DEG" || angle === "RAD" || angle === "GRA")
    settings.angle = angle
  try {
    const stored = JSON.parse(raw ?? "{}")
    if (!stored) return settings
    if (
      stored.format === "norm1" ||
      stored.format === "norm2" ||
      stored.format === "fix" ||
      stored.format === "sci"
    )
      settings.format = stored.format
    if (
      Number.isInteger(stored.digits) &&
      stored.digits >= 0 &&
      stored.digits <= 9
    )
      settings.digits = stored.digits
    if (typeof stored.math === "boolean") settings.math = stored.math
    if (typeof stored.mixed === "boolean") settings.mixed = stored.mixed
    if (typeof stored.frequency === "boolean")
      settings.frequency = stored.frequency
    if (typeof stored.polar === "boolean") settings.polar = stored.polar
  } catch {
    /* Use the defaults for damaged settings. */
  }
  return settings
}

function standardDigits(value: string) {
  return value.replace(/[০-৯]/g, (digit) =>
    String(digit.charCodeAt(0) - 0x09e6)
  )
}

function keyboardAction(key: string) {
  if (key === "Enter" || key === "=") return "="
  if (key === "Escape") return "clear"
  if (key === "Backspace" || key === "Delete") return "backspace"
  if (key === "Insert") return "overwrite"
  if (key === "×") return "*"
  if (key === "÷") return "/"
  if (key === "−") return "-"
  if (/^[0-9০-৯.+*/()^!%,πe-]$/.test(key)) return standardDigits(key)
}

function screenValue(
  value: Success,
  settings: DeviceSettings,
  displayMode: DisplayMode
): ScreenResult {
  const coordinate = value.coordinates
    ? `Y=${formatDeviceNumber(value.coordinates.Y, settings)}`
    : undefined
  if (displayMode === "dms") return { text: formatDms(value.value), coordinate }
  if (typeof displayMode === "object") {
    const engineering = engineeringNotation(
      value.value,
      displayMode.engineering
    )
    return {
      text: `${engineering.coefficient}×10^${engineering.exponent}`,
      coordinate,
    }
  }
  const normallyExact = Boolean(
    value.preferExact &&
    value.exact &&
    isDisplayExact(value.exact) &&
    settings.format !== "fix" &&
    settings.format !== "sci"
  )
  if (
    value.exact &&
    isDisplayExact(value.exact) &&
    (displayMode === "alternate" ? !normallyExact : normallyExact)
  ) {
    const exact = formatExact(value.exact, settings.mixed)
    const text = [
      exact.whole,
      exact.numerator + (exact.denominator ? "/" + exact.denominator : ""),
    ]
      .filter(Boolean)
      .join(" ")
    return { text, exact, coordinate }
  }
  return { text: formatDeviceNumber(value.value, settings), coordinate }
}

export function ScientificCalculatorTool() {
  const { t, language } = useTranslations()
  const rawHistory = useSyncExternalStore(
    subscribeStorage,
    readHistory,
    serverStorage
  )
  const rawAngle = useSyncExternalStore(
    subscribeStorage,
    readAngle,
    serverStorage
  )
  const rawSettings = useSyncExternalStore(
    subscribeStorage,
    readSettings,
    serverStorage
  )
  const rawVariables = useSyncExternalStore(
    subscribeStorage,
    readVariables,
    serverStorage
  )
  const savedHistory = useMemo(() => parseHistory(rawHistory), [rawHistory])
  const savedSettings = useMemo(
    () => parseSettings(rawSettings, rawAngle),
    [rawSettings, rawAngle]
  )
  const savedVariables = useMemo(
    () => parseVariables(rawVariables),
    [rawVariables]
  )
  const [localHistory, setLocalHistory] = useState<HistoryEntry[] | null>(null)
  const [localSettings, setLocalSettings] = useState<DeviceSettings | null>(
    null
  )
  const [localVariables, setLocalVariables] = useState<Variables | null>(null)
  const history = localHistory ?? savedHistory
  const settings = localSettings ?? savedSettings
  const variables = localVariables ?? savedVariables

  const [editor, setEditor] = useState(emptyEditor)
  const [value, setValue] = useState<Success | null>(null)
  const [extra, setExtra] = useState<ExtraResult | null>(null)
  const [feature, setFeature] = useState<Feature | null>(null)
  const [prompt, setPrompt] = useState<Prompt | null>(null)
  const [solveRepeat, setSolveRepeat] = useState(false)
  const [cannotSolve, setCannotSolve] = useState(false)
  const [randomArmed, setRandomArmed] = useState(false)
  const [answer, setAnswer] = useState(0)
  const [error, setError] = useState<CalculatorError | null>(null)
  const [modeMessage, setModeMessage] = useState<string | null>(null)
  const [displayMode, setDisplayMode] = useState<DisplayMode>("normal")
  const [modifier, setModifier] = useState<Modifier>(null)
  const [hyp, setHyp] = useState(false)
  const [overwrite, setOverwrite] = useState(false)
  const [operation, setOperation] = useState<"STO" | "RCL" | null>(null)
  const [menu, setMenu] = useState<Menu | null>(null)
  const [pressed, setPressed] = useState<string | null>(null)
  const [copyStatus, setCopyStatus] = useState<"copied" | "copyFailed" | null>(
    null
  )
  const [replayIndex, setReplayIndex] = useState(0)
  const device = useRef<HTMLDivElement>(null)
  const editorFocus = useRef<HTMLDivElement>(null)
  const pressTimer = useRef(0)
  const copyTimer = useRef(0)

  const expression = templateText(editor.nodes)
  const options = {
    angleMode: settings.angle,
    ans: answer,
    memory: variables.M ?? 0,
    variables,
    roundDigits: settings.format === "fix" ? settings.digits : undefined,
    roundSignificant:
      settings.format === "sci" ? settings.digits || 10 : undefined,
  }
  const advanced = useAdvancedCalculator({
    expression,
    options,
    settings,
    insert: insertLiteral,
    clear: clearForMode,
    errorMessage: setModeMessage,
  })
  const preview =
    advanced.mode === "COMP" &&
    !value &&
    !error &&
    !cannotSolve &&
    !prompt &&
    expression &&
    !/(?:integral|derivative|sigma|RanInt)\(/.test(expression)
      ? evaluate(expression, options)
      : null
  let screen = value
    ? screenValue(value, settings, displayMode)
    : preview?.ok
      ? screenValue(preview, settings, "normal")
      : null
  if (value && screen && extra) {
    if (extra.fixed && displayMode === "normal") screen = { text: extra.fixed }
    if (extra.unit) screen.unit = extra.unit
    if (extra.residual !== undefined) {
      screen.prefix = "X="
      screen.coordinate = `L-R=${formatDeviceNumber(extra.residual, settings)}`
    }
  }

  if (advanced.mode !== "COMP") screen = advanced.screen

  useLayoutEffect(() => {
    const layout = device.current
    const navbar = layout?.closest("main")?.previousElementSibling
    if (!layout || !(navbar instanceof HTMLElement)) return
    const offset = () =>
      layout.style.setProperty("--device-nav", `${navbar.offsetHeight}px`)
    offset()
    const observer = new ResizeObserver(offset)
    observer.observe(navbar)
    return () => observer.disconnect()
  }, [])

  useEffect(
    () => () => {
      window.clearTimeout(pressTimer.current)
      window.clearTimeout(copyTimer.current)
    },
    []
  )

  function updateHistory(next: HistoryEntry[]) {
    setLocalHistory(next)
    save(historyKey, JSON.stringify(next))
  }

  function changeSettings(next: DeviceSettings) {
    setLocalSettings(next)
    save(angleKey, next.angle)
    save(settingsKey, JSON.stringify(next))
    setDisplayMode("normal")
  }

  function changeVariables(next: Variables) {
    setLocalVariables(next)
    save(variablesKey, JSON.stringify(next))
  }

  function changeEditor(next: MathEditor) {
    if (
      templateText(next.nodes).length > maxExpressionLength ||
      !isMathTree(next.nodes)
    )
      return
    setEditor(next)
    advanced.clearOutput()
    setModeMessage(null)
    setValue(null)
    setExtra(null)
    setCannotSolve(false)
    setSolveRepeat(false)
    setError(null)
    setDisplayMode("normal")
    setCopyStatus(null)
  }

  function resumeEditor(key: string) {
    if ((error || cannotSolve) && key !== "backspace") return emptyEditor
    if (value || advanced.hasResult) {
      if (
        [
          "+",
          "-",
          "*",
          "/",
          "^",
          "!",
          "%",
          "power",
          "square",
          "cube",
          "reciprocal",
          "nPr",
          "nCr",
          "exponent",
        ].includes(key)
      )
        return loadExpression("Ans")
      return emptyEditor
    }
    return editor
  }

  function insertLiteral(text: string) {
    changeEditor(insertText(resumeEditor(text), text, overwrite))
  }

  function selectExpression(entry: HistoryEntry) {
    changeEditor(loadExpression(entry.expression, entry.nodes))
    editorFocus.current?.focus({ preventScroll: true })
  }

  function replay() {
    const entry = history[replayIndex % history.length]
    if (!entry) return
    selectExpression(entry)
    setReplayIndex((index) => index + 1)
  }

  function selectCaret(caret: Caret) {
    editorFocus.current?.focus({ preventScroll: true })
    changeEditor({ ...editor, caret })
  }

  function publish(
    outcome: Success,
    extraResult: ExtraResult | null = null,
    record = true
  ) {
    setValue(outcome)
    setExtra(extraResult)
    setAnswer(outcome.value)
    setError(null)
    setCannotSolve(false)
    setDisplayMode("normal")
    setCopyStatus(null)
    setReplayIndex(0)
    setEditor({ ...editor, caret: { path: [], index: editor.nodes.length } })
    if (record && expression) {
      updateHistory(
        [
          {
            expression,
            result: formatResult(outcome.value),
            nodes: editor.nodes,
          },
          ...history,
        ].slice(0, historyLimit)
      )
    }
  }

  function calculate(withVariables = variables) {
    const outcome = evaluate(expression, {
      ...options,
      variables: withVariables,
    })
    if (!outcome.ok) {
      setValue(null)
      setError(outcome.error)
      return
    }
    if (outcome.coordinates)
      changeVariables({ ...withVariables, ...outcome.coordinates })
    publish(outcome)
  }

  function commit() {
    if (solveRepeat) {
      openPrompt("solve", [])
      return
    }
    if (value || !expression) {
      setError(null)
      return
    }
    calculate()
  }

  function openPrompt(
    kind: Prompt["kind"],
    remaining: Variable[],
    defaults = variables
  ) {
    setValue(null)
    setError(null)
    setCannotSolve(false)
    setPrompt({
      kind,
      remaining,
      fresh: true,
      text: remaining[0] ? formatResult(defaults[remaining[0]] ?? 0) : "0",
    })
  }

  function startPrompt(kind: Prompt["kind"]) {
    const names = expressionVariables(expression)
    if (kind === "calc" && !names.length) return
    if (kind === "solve" && !/^[^=]+=[^=]+$/.test(expression)) {
      setValue(null)
      setSolveRepeat(false)
      setError("syntax")
      return
    }
    setSolveRepeat(false)
    openPrompt(
      kind,
      kind === "solve" ? names.filter((name) => name !== "X") : names
    )
  }

  function editPrompt(text: string) {
    if (prompt && text.length <= maxExpressionLength) {
      setPrompt({
        ...prompt,
        text: standardDigits(text),
        fresh: false,
        invalid: undefined,
      })
    }
  }

  function confirmPrompt() {
    if (!prompt) return
    const result = evaluate(prompt.text, options)
    if (!result.ok) {
      setPrompt({ ...prompt, invalid: result.error })
      return
    }
    const [name, ...remaining] = prompt.remaining
    if (name) {
      const next = updateVariable(variables, name, result.value)
      changeVariables(next)
      if (remaining.length || prompt.kind === "solve")
        openPrompt(prompt.kind, remaining, next)
      else {
        setPrompt(null)
        calculate(next)
      }
      return
    }
    setPrompt(null)
    const solved = solveEquation(expression, options, result.value)
    setSolveRepeat(solved.ok || solved.error === "noSolution")
    if (solved.ok) {
      changeVariables(updateVariable(variables, "X", solved.value))
      publish({ ok: true, value: solved.value }, { residual: solved.residual })
    } else if (solved.error === "syntax") setError("syntax")
    else setCannotSolve(true)
  }

  function displayRandom() {
    const random = randomDecimal()
    const fixed = random.toFixed(3)
    if (expression && !value && !error) insertLiteral(fixed)
    else publish({ ok: true, value: random }, { fixed }, false)
  }

  function chooseFeature(index: number) {
    setFeature(null)
    if (feature === "constants") {
      changeEditor(insertConstant(resumeEditor("constant"), index))
    } else if (feature === "random") {
      if (index === 0) displayRandom()
      else
        changeEditor(
          insertTemplate(resumeEditor("randomInteger"), "randomInteger")
        )
    } else if (feature === "conversions") {
      const input =
        value ??
        (expression
          ? evaluate(expression, options)
          : { ok: true as const, value: answer })
      if (!input.ok) {
        setError(input.error)
        return
      }
      const conversion = conversions[index]
      const converted = conversion.convert(input.value)
      if (!Number.isFinite(converted)) setError("overflow")
      else
        publish({ ok: true, value: converted }, { unit: conversion.to }, false)
    }
  }

  function clearForMode() {
    changeEditor(emptyEditor)
    setPrompt(null)
    setFeature(null)
    setMenu(null)
    setModifier(null)
    setOperation(null)
    setHyp(false)
  }

  function applyVariable(name: Variable) {
    if (operation === "STO") {
      const current = value ?? (preview?.ok ? preview : null)
      changeVariables(updateVariable(variables, name, current?.value ?? answer))
    } else {
      const recalled = variables[name] ?? 0
      if (operation === "RCL") insertLiteral(`(${formatResult(recalled)})`)
      else insertLiteral(name)
    }
    setOperation(null)
  }

  function setMenuView(next: Menu | null) {
    setMenu(next)
  }

  function reset(scope: "setup" | "memory" | "all") {
    if (scope !== "memory") changeSettings(defaultSettings)
    if (scope !== "setup") changeVariables({})
    if (scope === "all") {
      changeEditor(emptyEditor)
      setAnswer(0)
      setOverwrite(false)
      setOperation(null)
      setHyp(false)
      setModifier(null)
      updateHistory([])
    }
    setMenuView(null)
  }

  function convert(to: AngleMode) {
    const current = value ?? (preview?.ok ? preview : null)
    if (current) {
      const converted = convertAngle(current.value, settings.angle, to)
      if (Number.isFinite(converted)) {
        setValue({ ok: true, value: converted })
        setExtra(null)
        setAnswer(converted)
      } else setError("overflow")
    }
    changeSettings({ ...settings, angle: to })
    setMenuView(null)
  }

  function onPress(key: string, keyId = key) {
    if (menu === "mode" && /^[1-8]$/.test(key)) {
      advanced.chooseMode(modeNames[Number(key) - 1])
      return
    }
    if (menu && key === "clear") {
      setMenuView(null)
      return
    }
    if (prompt) {
      if (key === "clear") setPrompt(null)
      else if (key === "=") confirmPrompt()
      else if (key === "backspace")
        editPrompt(prompt.fresh ? "" : prompt.text.slice(0, -1))
      else if (/^[0-9.+*/()-]$/.test(key) || key === "negative") {
        editPrompt(
          (prompt.fresh ? "" : prompt.text) + (key === "negative" ? "-" : key)
        )
      }
      return
    }
    if (feature) {
      if (key === "clear") setFeature(null)
      return
    }
    if (key !== "shift" && key !== "random") setRandomArmed(false)
    if (error) {
      setError(null)
      if (key === "=") return
    }
    if (key === "shift" || key === "alpha") {
      setModifier(modifier === key ? null : key)
      setError(null)
      return
    }
    setModifier(null)
    if (key === "mode" || key === "setup") {
      setError(null)
      setModeMessage(null)
      setMenuView(menu === key ? null : key)
      return
    }
    if (advanced.handleKey(key)) return
    const variable =
      variableNames.find((name) => name === key) ??
      (operation ? keyVariables[keyId] : undefined)
    if (variable) {
      applyVariable(variable)
      return
    }
    if (operation) setOperation(null)
    if (key === "convertAngle" || key === "reset") {
      setError(null)
      setMenuView(menu === key ? null : key)
      return
    }
    if (menu) setMenuView(null)
    if (key === "hyp") {
      setError(null)
      setHyp(!hyp)
      return
    }
    const current = resumeEditor(key)
    setHyp(false)

    switch (key) {
      case "calc":
      case "solve":
        startPrompt(key)
        return
      case "equation":
        changeEditor(insertText(exitSlot(current), "="))
        return
      case "constants":
      case "conversions":
        setFeature(key)
        return
      case "random":
        if (randomArmed) {
          setFeature("random")
          setRandomArmed(false)
        } else {
          displayRandom()
          setRandomArmed(true)
        }
        return
      case "=":
        commit()
        return
      case "clear":
        changeEditor(emptyEditor)
        return
      case "backspace":
        changeEditor(deleteBefore(current))
        return
      case "overwrite":
        setOverwrite(!overwrite)
        setError(null)
        return
      case "store":
        setOperation("STO")
        setError(null)
        return
      case "recall":
        setOperation("RCL")
        setError(null)
        return
      case "M+":
      case "M-": {
        const current = value ?? (preview?.ok ? preview : null)
        const next =
          (variables.M ?? 0) +
          (key === "M+" ? 1 : -1) * (current?.value ?? answer)
        if (!Number.isFinite(next)) setError("overflow")
        else {
          setError(null)
          changeVariables(updateVariable(variables, "M", next))
        }
        return
      }
      case "format":
      case "engineering":
      case "dms": {
        const displayed = value ?? (preview?.ok ? preview : null)
        if (displayed && (key !== "dms" || value)) {
          setError(null)
          setValue(displayed)
          setDisplayMode(
            key === "format"
              ? displayMode === "alternate"
                ? "normal"
                : "alternate"
              : key === "dms"
                ? displayMode === "dms"
                  ? "normal"
                  : "dms"
                : {
                    engineering:
                      typeof displayMode === "object"
                        ? (displayMode.engineering + 1) % 4
                        : 0,
                  }
          )
        } else if (key === "dms")
          changeEditor(insertText(current, "°", overwrite))
        return
      }
      case "square":
      case "cube":
        changeEditor(
          insertTemplate(current, "power", key === "square" ? "2" : "3")
        )
        return
      case "^":
        changeEditor(insertTemplate(current, "power"))
        return
      case "tenPower":
      case "exponent":
      case "exp": {
        const base =
          key === "exponent"
            ? current.nodes.length
              ? "×10"
              : "10"
            : key === "tenPower"
              ? "10"
              : "e"
        changeEditor(
          insertTemplate(insertText(current, base, overwrite), "power")
        )
        return
      }
      case "negative":
        changeEditor(insertText(current, "-", overwrite))
        return
      case ")": {
        const outside = exitSlot(current, true)
        changeEditor(
          outside === current ? insertText(current, ")", overwrite) : outside
        )
        return
      }
      case "+":
      case "-":
      case "*":
      case "/": {
        const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" }
        changeEditor(insertText(exitSlot(current), symbols[key], overwrite))
        return
      }
    }
    const template = templates.find((item) => item === key)
    if (template) {
      changeEditor(insertTemplate(current, template))
      return
    }
    const functionName = functions.find((item) => item === key)
    if (functionName) {
      const trig = /^(a?)(sin|cos|tan)$/.test(functionName)
      changeEditor(
        insertText(
          current,
          functionName + (hyp && trig ? "h" : "") + "(",
          overwrite
        )
      )
      return
    }
    const text = key === "nPr" || key === "nCr" ? ` ${key} ` : key
    changeEditor(insertText(current, text, overwrite))
  }

  const keyboard = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.isComposing
    )
      return
    const target = event.target
    if (event.key === "Escape" && menu) {
      event.preventDefault()
      setMenuView(null)
      editorFocus.current?.focus({ preventScroll: true })
      return
    }
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest(
          "input, textarea, select, [role='dialog'], [role='menu'], [data-device-menu]"
        ) ||
        (event.key === "Enter" &&
          target.closest("button:not([data-calculator-key]), a, summary")))
    )
      return

    if (
      event.key.startsWith("Arrow") &&
      (!target ||
        target === document.body ||
        target === editorFocus.current ||
        (target instanceof HTMLElement &&
          target.closest("[data-calculator-key]")))
    ) {
      event.preventDefault()
      const direction =
        event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1
      setValue(null)
      setError(null)
      setEditor(
        event.key === "ArrowUp" || event.key === "ArrowDown"
          ? moveSlot(editor, direction)
          : moveCaret(editor, direction)
      )
      return
    }
    const letter =
      (modifier === "alpha" || operation) &&
      variableNames.find((name) => name === event.key.toUpperCase())
    const key =
      (advanced.mode === "BASE-N" && /^[A-F]$/i.test(event.key)
        ? event.key.toUpperCase()
        : undefined) ||
      letter ||
      (modifier === "alpha" && event.key === "="
        ? "equation"
        : keyboardAction(event.key))
    if (!key) return
    event.preventDefault()
    const ids: Partial<Record<string, string>> = {
      "!": "reciprocal",
      "%": "(",
      "^": "power",
      ",": ")",
      π: "exponent",
      e: "exponent",
      overwrite: "backspace",
    }
    const keyId = ids[key] ?? key
    onPress(key, keyId)
    setPressed(keyId)
    window.clearTimeout(pressTimer.current)
    pressTimer.current = window.setTimeout(() => setPressed(null), 130)
  })

  useEffect(() => {
    const handle = (event: KeyboardEvent) => keyboard(event)
    window.addEventListener("keydown", handle, { capture: true })
    return () =>
      window.removeEventListener("keydown", handle, { capture: true })
  }, [])

  async function copyResult() {
    if (!screen) return
    try {
      await navigator.clipboard.writeText(
        [
          [
            screen.prefix,
            screen.text,
            screen.unit ? " " + screen.unit : "",
          ].join(""),
          screen.coordinate,
        ]
          .filter(Boolean)
          .join("\n")
      )
      setCopyStatus("copied")
    } catch {
      setCopyStatus("copyFailed")
    }
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopyStatus(null), 1800)
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="mx-auto flex w-full max-w-[850px] flex-wrap items-center gap-x-4 gap-y-2">
        <Link
          href="/tools"
          className="inline-flex w-fit items-center gap-1.5 rounded text-sm font-medium text-muted-foreground hover:text-brand focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("common.backToDashboard")}
        </Link>
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
          {tool.name[language]}
        </h1>
      </header>
      <div className="mx-auto grid w-full max-w-[850px] min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div
          ref={device}
          dir="ltr"
          className="mx-auto w-full max-w-[420px] min-w-0 rounded-3xl border border-zinc-700 bg-zinc-950 p-2.5 shadow-xl [--device-alpha:#f9a8d4] [--device-nav:4rem] [--device-shift:#fcd34d] [.high-contrast_&]:border-2 [.high-contrast_&]:border-zinc-950"
          onPaste={(event) => {
            if (menu || prompt || feature) return
            const text = standardDigits(
              event.clipboardData.getData("text")
            ).trim()
            if (!text) return
            event.preventDefault()
            insertLiteral(text)
          }}
        >
          <div className="sticky top-(--device-nav) z-10 bg-zinc-950 pb-2">
            <CalculatorDisplay
              editor={editor}
              expression={expression}
              onCaret={selectCaret}
              focus={editorFocus}
              result={screen}
              error={error}
              message={
                modeMessage ?? (cannotSolve ? t("device.cantSolve") : undefined)
              }
              mode={advanced.mode}
              angle={settings.angle}
              memory={Boolean(variables.M)}
              modifier={modifier}
              operation={operation}
              math={settings.math}
              overwrite={overwrite}
              replay={history.length > 0}
              onReplay={replay}
              onCopy={copyResult}
              copyStatus={copyStatus}
              menu={
                prompt ? (
                  <CalculatorValuePrompt
                    variable={prompt.remaining[0] ?? "X"}
                    start={prompt.kind === "solve" && !prompt.remaining.length}
                    text={prompt.text}
                    error={prompt.invalid}
                    onText={editPrompt}
                    onConfirm={confirmPrompt}
                    onClose={() => setPrompt(null)}
                  />
                ) : feature ? (
                  <CalculatorFeatureMenu
                    key={feature}
                    feature={feature}
                    onSelect={chooseFeature}
                    onClose={() => setFeature(null)}
                  />
                ) : menu ? (
                  <CalculatorMenu
                    menu={menu}
                    settings={settings}
                    onSettings={changeSettings}
                    onClose={() => setMenuView(null)}
                    onConvert={convert}
                    onReset={reset}
                    activeMode={advanced.mode}
                    onMode={advanced.chooseMode}
                  />
                ) : advanced.panel ? (
                  <AdvancedPanel
                    panel={advanced.panel}
                    onArrow={advanced.onArrow}
                    onCell={advanced.onCell}
                    onText={advanced.onText}
                    onEnter={advanced.onEnter}
                    onClose={advanced.onClose}
                    onCalculate={advanced.onCalculate}
                  />
                ) : undefined
              }
            />
            {operation && (
              <p role="status" className="pt-1 text-center text-xs text-white">
                {t("device.chooseVariable")}
              </p>
            )}
          </div>
          <CalculatorKeypad
            modifier={modifier}
            hyp={hyp}
            pressed={pressed}
            baseMode={advanced.mode === "BASE-N"}
            onPress={onPress}
          />
        </div>
        <CalculatorHistory
          className="mx-auto w-full max-w-[420px] lg:max-w-none"
          entries={history}
          onSelect={selectExpression}
          onInsert={insertLiteral}
          onClear={() => updateHistory([])}
        />
      </div>
    </div>
  )
}
