import {
  cvSections,
  cvTemplates,
  docKinds,
  extraSections,
  MAX_CV_PHOTO_LENGTH,
  normalizeCv,
  type Cv,
  type CvSummary,
  type SavedCv,
} from "@/lib/cv-builder"

const sectionIds = cvSections as readonly string[]

function stringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string")
}

function knownSections(value: unknown): boolean {
  return stringList(value) && value.every((item) => sectionIds.includes(item))
}

function headingMap(value: unknown): boolean {
  return (
    object(value) &&
    Object.entries(value).every(
      ([key, item]) =>
        typeof item === "string" &&
        (key === "summary" || sectionIds.includes(key))
    )
  )
}

export type CvDraft = {
  cv: Cv
  source: { id: string; revision: number } | null
  dirty: boolean
}

const draftKey = (userId: string) => `prepza.cvDraft.v1.${userId}`
const unsavedDrafts = new Map<string, CvDraft>()

function object(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function textFields(value: unknown): boolean {
  return (
    object(value) &&
    Object.values(value).every((item) => typeof item === "string")
  )
}

function isCv(value: unknown): value is Cv {
  if (
    !object(value) ||
    !object(value.sections) ||
    !textFields(value.personal) ||
    !Array.isArray(value.extra)
  )
    return false
  return (
    typeof value.title === "string" &&
    typeof value.summary === "string" &&
    (value.language === "en" || value.language === "bn") &&
    cvTemplates.some((template) => template === value.template) &&
    value.extra.every((section) =>
      extraSections.some((option) => option === section)
    ) &&
    new Set(value.extra).size === value.extra.length &&
    // Fields added after the first release: optional so older saves still load.
    (value.targetPosition === undefined ||
      typeof value.targetPosition === "string") &&
    (value.sectionOrder === undefined || knownSections(value.sectionOrder)) &&
    (value.headings === undefined || headingMap(value.headings)) &&
    (value.docKind === undefined ||
      (typeof value.docKind === "string" &&
        docKinds.some((kind) => kind === value.docKind))) &&
    typeof value.photo === "string" &&
    value.photo.length <= MAX_CV_PHOTO_LENGTH &&
    (!value.photo ||
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value.photo)) &&
    [
      "showPhoto",
      "pageNumbers",
      "manualEducation",
      "referencesOnRequest",
      "sample",
    ].every((key) => typeof value[key] === "boolean") &&
    cvSections.every((section) => {
      const entries = (value.sections as Record<string, unknown>)[section]
      // Sections introduced later may be absent from older saved documents.
      if (entries === undefined) return true
      return (
        Array.isArray(entries) &&
        entries.every(
          (entry: unknown) =>
            object(entry) &&
            typeof entry.id === "string" &&
            textFields(entry.fields) &&
            (entry.current === undefined || typeof entry.current === "boolean")
        )
      )
    })
  )
}

function validSource(
  source: unknown
): source is NonNullable<CvDraft["source"]> {
  return (
    object(source) &&
    typeof source.id === "string" &&
    /^[a-f\d]{24}$/i.test(source.id) &&
    typeof source.revision === "number" &&
    Number.isSafeInteger(source.revision) &&
    source.revision > 0
  )
}

export function readCvDraft(userId: string): CvDraft | null {
  const inMemory = unsavedDrafts.get(userId)
  if (inMemory) return inMemory
  const raw = localStorage.getItem(draftKey(userId))
  if (!raw) return null
  const value: unknown = JSON.parse(raw)
  if (
    object(value) &&
    isCv(value.cv) &&
    (value.source === null || validSource(value.source)) &&
    typeof value.dirty === "boolean"
  ) {
    return {
      cv: normalizeCv(value.cv),
      source: value.source,
      dirty: value.dirty,
    }
  }
  throw new Error("Invalid CV recovery draft")
}

export function writeCvDraft(userId: string, draft: CvDraft) {
  const key = draftKey(userId)
  if (!draft.dirty) {
    unsavedDrafts.delete(userId)
    localStorage.removeItem(key)
  } else {
    unsavedDrafts.set(userId, draft)
    localStorage.setItem(key, JSON.stringify(draft))
    unsavedDrafts.delete(userId)
  }
}

export class CvApiError extends Error {
  constructor(readonly status: number) {
    super("CV request failed")
  }
}

const api = "/api/v1/cvs"
async function request(
  path = "",
  method = "GET",
  body?: object,
  signal?: AbortSignal
): Promise<unknown> {
  const response = await fetch(`${api}${path}`, {
    method,
    signal,
    cache: "no-store",
    credentials: "same-origin",
    ...(body
      ? {
          body: JSON.stringify(body),
          headers: { "content-type": "application/json" },
        }
      : {}),
  })
  if (!response.ok) throw new CvApiError(response.status)
  if (response.status === 204) return
  const data: unknown = await response.json()
  if (!object(data) || data.success !== true) throw new CvApiError(502)
  return data.data
}

function cvSummary(value: unknown): value is CvSummary {
  return (
    object(value) &&
    typeof value.title === "string" &&
    typeof value.updatedAt === "string" &&
    Number.isFinite(Date.parse(value.updatedAt)) &&
    validSource(value)
  )
}

function savedCv(value: unknown): SavedCv {
  if (!cvSummary(value) || !("cv" in value) || !isCv(value.cv))
    throw new CvApiError(502)
  return {
    id: value.id,
    updatedAt: value.updatedAt,
    revision: value.revision,
    cv: normalizeCv(value.cv),
  }
}

export async function listSavedCvs(signal?: AbortSignal) {
  const value = await request("", "GET", undefined, signal)
  if (!Array.isArray(value) || !value.every(cvSummary))
    throw new CvApiError(502)
  return value
}

export async function openSavedCv(id: string) {
  return savedCv(await request(`/${id}`))
}

export async function saveCv(cv: Cv, source: CvDraft["source"]) {
  return savedCv(
    await (source
      ? request(`/${source.id}`, "PUT", { cv, revision: source.revision })
      : request("", "POST", { cv }))
  )
}

export async function deleteSavedCv(entry: CvSummary) {
  await request(`/${entry.id}`, "DELETE", { revision: entry.revision })
}
