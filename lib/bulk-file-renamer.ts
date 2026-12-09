export type RenameMode = "custom" | "sequence" | "prefix" | "suffix" | "replace"
export type LetterCase = "preserve" | "lowercase" | "uppercase" | "titlecase"
export type SpaceMode = "preserve" | "remove" | "hyphen" | "underscore"
export type ExtensionMode = "preserve" | "change"

export interface RenameSettings {
  mode: RenameMode
  baseName: string
  startNumber: number
  digits: number
  separator: string
  prefix: string
  suffix: string
  findText: string
  replaceText: string
  addDate: boolean
  letterCase: LetterCase
  spaces: SpaceMode
  extensionMode: ExtensionMode
  newExtension: string
}

export interface RenamePreview {
  originalName: string
  proposedName: string
  sanitized: boolean
  duplicate: boolean
  error: "empty" | "invalidExtension" | "invalidFilename" | "tooLong" | null
}

export const DEFAULT_RENAME_SETTINGS: RenameSettings = {
  mode: "sequence",
  baseName: "Document",
  startNumber: 1,
  digits: 3,
  separator: "_",
  prefix: "",
  suffix: "",
  findText: "",
  replaceText: "",
  addDate: false,
  letterCase: "preserve",
  spaces: "preserve",
  extensionMode: "preserve",
  newExtension: "",
}

type NameParts = { stem: string; extension: string }

function splitName(name: string): NameParts {
  const leaf = name.split(/[\\/]/).pop() ?? name
  const dot = leaf.lastIndexOf(".")
  return dot > 0
    ? { stem: leaf.slice(0, dot), extension: leaf.slice(dot + 1) }
    : { stem: leaf, extension: "" }
}

function dateStamp(date: Date): string {
  const twoDigits = (value: number) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`
}

function changeCase(value: string, letterCase: LetterCase): string {
  if (letterCase === "lowercase") return value.toLowerCase()
  if (letterCase === "uppercase") return value.toUpperCase()
  if (letterCase === "titlecase") {
    return value.toLowerCase().replace(/(^|[\s_-])([^\s_-])/gu, (_match, separator: string, character: string) => separator + character.toUpperCase())
  }
  return value
}

function changeSpaces(value: string, mode: SpaceMode): string {
  if (mode === "remove") return value.replace(/\s+/gu, "")
  if (mode === "hyphen") return value.trim().replace(/\s+/gu, "-")
  if (mode === "underscore") return value.trim().replace(/\s+/gu, "_")
  return value
}

function sanitizeStem(value: string): { stem: string; changed: boolean } {
  const cleaned = value
    .replace(/[<>:"/\\|?*\u0000-\u001f]/gu, "_")
    .trim()
    .replace(/[. ]+$/gu, "")
  const safe = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])$/iu.test(cleaned)
    ? `_${cleaned}`
    : cleaned
  return { stem: safe, changed: safe !== value }
}

function validateName(name: string, stem: string, extension: string): RenamePreview["error"] {
  if (!stem) return "empty"
  if (Array.from(name).length > 255) return "tooLong"
  if (extension && !/^[^<>:"/\\|?*\u0000-\u001f. ]+(?:\.[^<>:"/\\|?*\u0000-\u001f. ]+)*$/u.test(extension)) {
    return "invalidExtension"
  }
  if (/[<>:"/\\|?*\u0000-\u001f]/u.test(name) || /[. ]$/u.test(name)) return "invalidFilename"
  return null
}

/** Builds a safe, deterministic preview; originals remain untouched. */
export function previewBulkRenames(
  files: readonly { name: string }[],
  settings: RenameSettings,
  date = new Date()
): RenamePreview[] {
  const previews = files.map(({ name: originalName }, index): RenamePreview => {
    const { stem: originalStem, extension: originalExtension } = splitName(originalName)
    let stem: string
    switch (settings.mode) {
      case "custom":
        stem = settings.baseName
        break
      case "sequence": {
        const number = Math.max(0, Math.trunc(settings.startNumber)) + index
        const digits = Math.min(12, Math.max(1, Math.trunc(settings.digits) || 1))
        stem = `${settings.baseName}${settings.separator}${String(number).padStart(digits, "0")}`
        break
      }
      case "prefix":
        stem = `${settings.prefix}${originalStem}`
        break
      case "suffix":
        stem = `${originalStem}${settings.suffix}`
        break
      case "replace":
        stem = settings.findText ? originalStem.split(settings.findText).join(settings.replaceText) : originalStem
        break
    }

    if (settings.addDate) stem = `${stem}_${dateStamp(date)}`
    stem = changeCase(changeSpaces(stem, settings.spaces), settings.letterCase)
    const sanitizedStem = sanitizeStem(stem)

    let extension = originalExtension
    if (settings.extensionMode === "change") {
      extension = settings.newExtension.trim().replace(/^\.+/u, "")
    }
    const proposedName = `${sanitizedStem.stem}${extension ? `.${extension}` : ""}`
    const error = validateName(proposedName, sanitizedStem.stem, extension)
    return { originalName, proposedName, sanitized: sanitizedStem.changed, duplicate: false, error }
  })

  const occurrences = new Map<string, number[]>()
  previews.forEach((preview, index) => {
    if (preview.error) return
    const key = preview.proposedName.toLocaleLowerCase("en-US")
    const indexes = occurrences.get(key) ?? []
    indexes.push(index)
    occurrences.set(key, indexes)
  })
  for (const indexes of occurrences.values()) {
    if (indexes.length > 1) {
      for (const index of indexes) {
        const preview = previews[index]
        if (preview) preview.duplicate = true
      }
    }
  }
  return previews
}

export function canDownloadRenamedFiles(previews: readonly RenamePreview[]): boolean {
  return previews.length > 0 && previews.every((preview) => !preview.error && !preview.duplicate)
}
