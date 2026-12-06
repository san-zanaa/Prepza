import {
  isLetter,
  normalizeLetter,
  type Letter,
  type LetterKind,
} from "@/lib/letters"

/**
 * Letters are personal documents, so they stay in this browser only: one
 * local draft per letter type, no network calls and no account storage.
 */
const draftKey = (kind: LetterKind) => `prepza.letterDraft.v1.${kind}`

export function readLetterDraft(kind: LetterKind): Letter | null {
  try {
    const raw = window.localStorage.getItem(draftKey(kind))
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!isLetter(value) || value.kind !== kind) return null
    return normalizeLetter(value)
  } catch {
    return null
  }
}

export function writeLetterDraft(letter: Letter): void {
  window.localStorage.setItem(draftKey(letter.kind), JSON.stringify(letter))
}

export function clearLetterDraft(kind: LetterKind): void {
  try {
    window.localStorage.removeItem(draftKey(kind))
  } catch {
    // Storage may be unavailable in private mode; nothing to clean up then.
  }
}
