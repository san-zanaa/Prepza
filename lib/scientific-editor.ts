import { scientificConstants } from "./scientific-reference"

export type Template =
  | "fraction"
  | "mixed"
  | "root"
  | "cubeRoot"
  | "power"
  | "nthRoot"
  | "logBase"
  | "reciprocal"
  | "integral"
  | "derivative"
  | "sigma"
  | "randomInteger"
  | "constant"
export type MathNode =
  string | { template: Template; slots: MathNode[][]; constantIndex?: number }
export type Caret = { path: number[]; index: number }
export type MathEditor = { nodes: MathNode[]; caret: Caret }
const slotCounts: Record<Template, number> = {
  fraction: 2,
  mixed: 3,
  root: 1,
  cubeRoot: 1,
  power: 2,
  nthRoot: 2,
  logBase: 2,
  reciprocal: 1,
  integral: 3,
  derivative: 2,
  sigma: 3,
  randomInteger: 2,
  constant: 0,
}
export const emptyEditor: MathEditor = {
  nodes: [],
  caret: { path: [], index: 0 },
}

export function sameCaret(a: Caret, b: Caret): boolean {
  return (
    a.index === b.index &&
    a.path.length === b.path.length &&
    a.path.every((part, index) => part === b.path[index])
  )
}

function editSlot(
  nodes: MathNode[],
  path: number[],
  edit: (slot: MathNode[]) => MathNode[]
): MathNode[] {
  if (!path.length) return edit(nodes)
  const [index, slotIndex, ...rest] = path
  const node = nodes[index]
  if (!node || typeof node === "string") return nodes
  return nodes.map((item, i) =>
    i === index
      ? {
          ...node,
          slots: node.slots.map((slot, j) =>
            j === slotIndex ? editSlot(slot, rest, edit) : slot
          ),
        }
      : item
  )
}

function readSlot(nodes: MathNode[], path: number[]): MathNode[] {
  if (!path.length) return nodes
  const [index, slot, ...rest] = path
  const node = nodes[index]
  return node && typeof node !== "string"
    ? readSlot(node.slots[slot], rest)
    : []
}

export function insertText(
  editor: MathEditor,
  text: string,
  overwrite = false
): MathEditor {
  const { path, index } = editor.caret
  const incoming = [...text]
  return {
    nodes: editSlot(editor.nodes, path, (slot) => [
      ...slot.slice(0, index),
      ...incoming,
      ...slot.slice(index + (overwrite ? incoming.length : 0)),
    ]),
    caret: { path, index: index + incoming.length },
  }
}

export function loadExpression(
  expression: string,
  nodes?: MathNode[]
): MathEditor {
  const next = nodes ?? [...expression]
  return { nodes: next, caret: { path: [], index: next.length } }
}

function orderedCarets(nodes: MathNode[], path: number[] = []): Caret[] {
  const carets: Caret[] = [{ path, index: 0 }]
  nodes.forEach((node, index) => {
    if (typeof node !== "string") {
      node.slots.forEach((slot, slotIndex) =>
        carets.push(...orderedCarets(slot, [...path, index, slotIndex]))
      )
    }
    carets.push({ path, index: index + 1 })
  })
  return carets
}

export function moveCaret(editor: MathEditor, amount: -1 | 1): MathEditor {
  const positions = orderedCarets(editor.nodes)
  const current = positions.findIndex((caret) => sameCaret(caret, editor.caret))
  const next = Math.max(0, Math.min(positions.length - 1, current + amount))
  return { ...editor, caret: positions[next] }
}

export function moveSlot(editor: MathEditor, direction: -1 | 1): MathEditor {
  const { path, index } = editor.caret
  if (!path.length) return moveCaret(editor, direction)
  const parentPath = path.slice(0, -2)
  const nodeIndex = path.at(-2)!
  const slotIndex = path.at(-1)! + direction
  const node = readSlot(editor.nodes, parentPath)[nodeIndex]
  if (typeof node === "string" || !node || !node.slots[slotIndex])
    return moveCaret(editor, direction)
  return {
    ...editor,
    caret: {
      path: [...parentPath, nodeIndex, slotIndex],
      index: Math.min(index, node.slots[slotIndex].length),
    },
  }
}

export function deleteBefore(editor: MathEditor): MathEditor {
  const { path, index } = editor.caret
  if (index === 0) {
    if (!path.length) return editor
    const parentPath = path.slice(0, -2)
    const offset = path.at(-2)!
    const template = readSlot(editor.nodes, parentPath)[offset]
    if (
      typeof template !== "string" &&
      template.slots.every((slot) => !slot.length)
    ) {
      return {
        nodes: editSlot(editor.nodes, parentPath, (slot) =>
          slot.filter((_, i) => i !== offset)
        ),
        caret: { path: parentPath, index: offset },
      }
    }
    return moveCaret(editor, -1)
  }
  return {
    nodes: editSlot(editor.nodes, path, (slot) =>
      slot.filter((_, i) => i !== index - 1)
    ),
    caret: { path, index: index - 1 },
  }
}

function operandStart(slot: MathNode[], end: number): number {
  const previous = slot[end - 1]
  if (previous === undefined) return end
  if (typeof previous !== "string") return end - 1
  if (previous === ")") {
    let depth = 0
    for (let i = end - 1; i >= 0; i--) {
      if (slot[i] === ")") depth++
      if (slot[i] === "(" && --depth === 0) {
        while (
          i > 0 &&
          typeof slot[i - 1] === "string" &&
          /^[a-z]$/.test(String(slot[i - 1]))
        )
          i--
        return i
      }
    }
  }
  if (/[\d.]/.test(previous)) {
    let start = end - 1
    while (
      start > 0 &&
      typeof slot[start - 1] === "string" &&
      /^[\d.]$/.test(String(slot[start - 1]))
    )
      start--
    return start
  }
  if (/[πeA-FXYM]/.test(previous)) return end - 1
  if (slot.slice(Math.max(0, end - 3), end).join("") === "Ans") return end - 3
  return end
}

export function insertTemplate(
  editor: MathEditor,
  template: Template,
  exponent?: string
): MathEditor {
  const { path, index } = editor.caret
  const active = readSlot(editor.nodes, path)
  const usesPrevious = template === "power" || template === "reciprocal"
  const start = usesPrevious ? operandStart(active, index) : index
  const slots: MathNode[][] = Array.from(
    { length: slotCounts[template] },
    () => []
  )
  if (start < index) slots[0] = active.slice(start, index)
  if (template === "power" && exponent) slots[1] = [...exponent]
  const node = { template, slots }
  const nodes = editSlot(editor.nodes, path, (slot) => [
    ...slot.slice(0, start),
    node,
    ...slot.slice(index),
  ])
  const filled = slots.every((slot) => slot.length > 0)
  const nextSlot = slots.findIndex((slot) => slot.length === 0)
  return {
    nodes,
    caret: filled
      ? { path, index: start + 1 }
      : { path: [...path, start, nextSlot], index: 0 },
  }
}

export function insertConstant(
  editor: MathEditor,
  constantIndex: number
): MathEditor {
  const { path, index } = editor.caret
  const node = { template: "constant" as const, slots: [], constantIndex }
  return {
    nodes: editSlot(editor.nodes, path, (slot) => [
      ...slot.slice(0, index),
      node,
      ...slot.slice(index),
    ]),
    caret: { path, index: index + 1 },
  }
}

function openParentheses(nodes: MathNode[], end: number): number {
  return nodes
    .slice(0, end)
    .reduce<number>(
      (balance, node) =>
        node === "(" ? balance + 1 : node === ")" ? balance - 1 : balance,
      0
    )
}

export function exitSlot(editor: MathEditor, nextSlot = false): MathEditor {
  const { path, index } = editor.caret
  if (
    !path.length ||
    openParentheses(readSlot(editor.nodes, path), index) > 0 ||
    (!nextSlot && index === 0)
  )
    return editor
  const parentPath = path.slice(0, -2)
  const nodeIndex = path.at(-2)!
  const slotIndex = path.at(-1)!
  const parent = readSlot(editor.nodes, parentPath)[nodeIndex]
  if (nextSlot && typeof parent !== "string" && parent.slots[slotIndex + 1]) {
    return {
      ...editor,
      caret: { path: [...parentPath, nodeIndex, slotIndex + 1], index: 0 },
    }
  }
  return { ...editor, caret: { path: parentPath, index: nodeIndex + 1 } }
}

export function templateText(nodes: MathNode[]): string {
  return nodes
    .map((node) => {
      if (typeof node === "string") return node
      const [first, second, third] = node.slots.map(templateText)
      switch (node.template) {
        case "fraction":
          return `((${first})/(${second}))`
        case "mixed":
          return `mixed(${first},${second},${third})`
        case "root":
          return `sqrt(${first})`
        case "cubeRoot":
          return `cbrt(${first})`
        case "power":
          return `(${first})^(${second})`
        case "nthRoot":
          return `nthRoot(${first},${second})`
        case "logBase":
          return `logBase(${first},${second})`
        case "reciprocal":
          return `(1/(${first}))`
        case "integral":
          return `integral(${first},${second},${third})`
        case "derivative":
          return `derivative(${first},${second})`
        case "sigma":
          return `sigma(${first},${second},${third})`
        case "randomInteger":
          return `RanInt(${first},${second})`
        case "constant":
          return `(${scientificConstants[node.constantIndex ?? -1]?.[2] ?? ""})`
      }
    })
    .join("")
}

export function isMathTree(value: unknown, depth = 0): value is MathNode[] {
  if (!Array.isArray(value) || value.length > 512 || depth > 24) return false
  return value.every((node) => {
    if (typeof node === "string") return node.length === 1
    if (
      !node ||
      typeof node !== "object" ||
      typeof node.template !== "string" ||
      !Object.hasOwn(slotCounts, node.template)
    )
      return false
    if (
      node.template === "constant" &&
      !scientificConstants[node.constantIndex]
    )
      return false
    return (
      Array.isArray(node.slots) &&
      node.slots.length === slotCounts[node.template as Template] &&
      node.slots.every((slot: unknown) => isMathTree(slot, depth + 1))
    )
  })
}
