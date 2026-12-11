export type ProfileFields = {
  phone: string
  dateOfBirth: string
  location: string
  address: string
  headline: string
  education: string
  skills: string
  portfolio: string
  linkedin: string
  about: string
}

export type SavedProfile = {
  userId: string
  fields: ProfileFields
  photo: Blob | null
  updatedAt: string
}

export type ProfileFile = {
  id: string
  userId: string
  name: string
  type: string
  size: number
  updatedAt: string
  content: Blob
}

const DATABASE_NAME = "prepza-profile-vault"
const DATABASE_VERSION = 1
const PROFILE_STORE = "profiles"
const FILE_STORE = "files"
export const MAX_PROFILE_FILE_BYTES = 50 * 1024 * 1024
export const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024

export const emptyProfileFields: ProfileFields = {
  phone: "",
  dateOfBirth: "",
  location: "",
  address: "",
  headline: "",
  education: "",
  skills: "",
  portfolio: "",
  linkedin: "",
  about: "",
}

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("This browser does not support local profile storage.")
    )
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(PROFILE_STORE)) {
        database.createObjectStore(PROFILE_STORE, { keyPath: "userId" })
      }
      if (!database.objectStoreNames.contains(FILE_STORE)) {
        const files = database.createObjectStore(FILE_STORE, { keyPath: "id" })
        files.createIndex("by-user", "userId", { unique: false })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error("Could not open profile storage."))
    request.onblocked = () =>
      reject(
        new Error(
          "Profile storage is busy in another tab. Close other Prepza tabs and try again."
        )
      )
  })
}

function runRequest<T>(
  storeName: string,
  mode: IDBTransactionMode,
  makeRequest: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDatabase().then(
    (database) =>
      new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, mode)
        const request = makeRequest(transaction.objectStore(storeName))
        let result: T | undefined

        request.onsuccess = () => {
          result = request.result
        }
        request.onerror = () =>
          reject(request.error ?? new Error("Profile storage request failed."))
        transaction.oncomplete = () => resolve(result as T)
        transaction.onerror = () =>
          reject(
            transaction.error ??
              new Error("Profile storage transaction failed.")
          )
        transaction.onabort = () =>
          reject(
            transaction.error ??
              new Error("Profile storage transaction was cancelled.")
          )
      })
  )
}

export async function readProfile(
  userId: string
): Promise<SavedProfile | null> {
  return (
    (await runRequest<SavedProfile | undefined>(
      PROFILE_STORE,
      "readonly",
      (store) => store.get(userId)
    )) ?? null
  )
}

export async function saveProfile(profile: SavedProfile): Promise<void> {
  await runRequest<IDBValidKey>(PROFILE_STORE, "readwrite", (store) =>
    store.put(profile)
  )
}

export async function listProfileFiles(userId: string): Promise<ProfileFile[]> {
  const files = await runRequest<ProfileFile[]>(
    FILE_STORE,
    "readonly",
    (store) => store.index("by-user").getAll(userId)
  )
  return files.sort((first, second) =>
    second.updatedAt.localeCompare(first.updatedAt)
  )
}

export async function saveProfileFile(
  userId: string,
  file: File
): Promise<void> {
  const saved: ProfileFile = {
    id: crypto.randomUUID(),
    userId,
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    updatedAt: new Date().toISOString(),
    content: file,
  }
  await runRequest<IDBValidKey>(FILE_STORE, "readwrite", (store) =>
    store.put(saved)
  )
}

export async function readProfileFile(
  userId: string,
  id: string
): Promise<ProfileFile | null> {
  const file = await runRequest<ProfileFile | undefined>(
    FILE_STORE,
    "readonly",
    (store) => store.get(id)
  )
  return file?.userId === userId ? file : null
}

export async function deleteProfileFile(
  userId: string,
  id: string
): Promise<boolean> {
  const file = await readProfileFile(userId, id)
  if (!file) return false
  await runRequest<undefined>(FILE_STORE, "readwrite", (store) =>
    store.delete(id)
  )
  return true
}
