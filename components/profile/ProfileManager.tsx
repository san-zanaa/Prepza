"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { createPortal } from "react-dom"
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import {
  Camera,
  Download,
  FileText,
  Loader2,
  LogOut,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { authClient } from "@/lib/auth-client"
import {
  deleteProfileFile,
  emptyProfileFields,
  listProfileFiles,
  MAX_PROFILE_FILE_BYTES,
  MAX_PROFILE_PHOTO_BYTES,
  readProfile,
  readProfileFile,
  saveProfile,
  saveProfileFile,
  type ProfileFields,
  type ProfileFile,
} from "@/lib/profile-vault"
import type { SessionUser } from "@/types"

const textAreaClassName =
  "min-h-24 w-full resize-y rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15"

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function isWebUrl(value: string) {
  if (!value.trim()) return true
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export function ProfileManager({ user }: { user: SessionUser }) {
  const { t } = useTranslations()
  const router = useRouter()
  const fileInput = useRef<HTMLInputElement>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const [fields, setFields] = useState<ProfileFields>(emptyProfileFields)
  const [photo, setPhoto] = useState<Blob | null>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [files, setFiles] = useState<ProfileFile[]>([])
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [signOutPending, setSignOutPending] = useState(false)
  const [signOutError, setSignOutError] = useState(false)

  async function handleSignOut() {
    if (signOutPending) return
    setSignOutPending(true)
    setSignOutError(false)
    try {
      const { error: signOutFailure } = await authClient.signOut()
      if (signOutFailure) {
        setSignOutError(true)
        return
      }
      router.refresh()
    } catch {
      setSignOutError(true)
    } finally {
      setSignOutPending(false)
    }
  }

  useEffect(() => {
    let active = true
    Promise.all([readProfile(user.id), listProfileFiles(user.id)])
      .then(([profile, savedFiles]) => {
        if (!active) return
        setFields({ ...emptyProfileFields, ...profile?.fields })
        setPhoto(profile?.photo ?? null)
        setPhotoUrl(profile?.photo ? URL.createObjectURL(profile.photo) : null)
        setUpdatedAt(profile?.updatedAt ?? null)
        setFiles(savedFiles)
        setError(null)
      })
      .catch(() => {
        if (active) setError(t("profile.storageError"))
      })
      .finally(() => {
        if (active) setReady(true)
      })

    return () => {
      active = false
    }
  }, [t, user.id])

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl)
    }
  }, [photoUrl])

  function replacePhoto(nextPhoto: Blob | null) {
    setPhoto(nextPhoto)
    setPhotoUrl(nextPhoto ? URL.createObjectURL(nextPhoto) : null)
  }

  function updateField(field: keyof ProfileFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }))
    setNotice(null)
    setError(null)
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!ready || saving) return
    if (!isWebUrl(fields.portfolio) || !isWebUrl(fields.linkedin)) {
      setError(t("profile.invalidUrl"))
      setNotice(null)
      return
    }
    if (
      fields.dateOfBirth &&
      new Date(`${fields.dateOfBirth}T00:00:00`).getTime() > Date.now()
    ) {
      setError(t("profile.invalidDate"))
      setNotice(null)
      return
    }

    setSaving(true)
    setError(null)
    setNotice(null)
    try {
      const nextUpdatedAt = new Date().toISOString()
      await saveProfile({
        userId: user.id,
        fields,
        photo,
        updatedAt: nextUpdatedAt,
      })
      setUpdatedAt(nextUpdatedAt)
      setNotice(t("profile.saved"))
    } catch {
      setError(t("profile.storageError"))
    } finally {
      setSaving(false)
    }
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0]
    event.currentTarget.value = ""
    if (!selected) return
    if (
      !new Set(["image/png", "image/jpeg", "image/webp"]).has(selected.type)
    ) {
      setError(t("profile.photoTypeError"))
      return
    }
    if (selected.size > MAX_PROFILE_PHOTO_BYTES) {
      setError(t("profile.photoSizeError"))
      return
    }
    replacePhoto(selected)
    setError(null)
    setNotice(null)
  }

  async function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ""
    if (!selectedFiles.length || uploading) return

    const acceptable = selectedFiles.filter(
      (file) => file.size <= MAX_PROFILE_FILE_BYTES
    )
    setUploading(true)
    setError(
      acceptable.length === selectedFiles.length
        ? null
        : t("profile.fileSizeError")
    )
    setNotice(null)

    try {
      for (const file of acceptable) await saveProfileFile(user.id, file)
      setFiles(await listProfileFiles(user.id))
    } catch {
      setError(t("profile.storageError"))
      try {
        setFiles(await listProfileFiles(user.id))
      } catch {
        // Keep the last known list visible when the browser storage is unavailable.
      }
    } finally {
      setUploading(false)
    }
  }

  async function handleDownload(file: ProfileFile) {
    try {
      const stored = await readProfileFile(user.id, file.id)
      if (!stored) throw new Error("File not found")
      const objectUrl = URL.createObjectURL(stored.content)
      const anchor = document.createElement("a")
      anchor.href = objectUrl
      anchor.download = stored.name
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    } catch {
      setError(t("profile.fileActionError"))
    }
  }

  async function handleDelete(file: ProfileFile) {
    if (!window.confirm(t("profile.confirmRemove"))) return
    try {
      await deleteProfileFile(user.id, file.id)
      setFiles((current) => current.filter((item) => item.id !== file.id))
      setError(null)
    } catch {
      setError(t("profile.fileActionError"))
    }
  }

  const initial = user.name.trim().charAt(0).toUpperCase() || "U"

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("profile.myProfile")}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("profile.intro")}
        </p>
      </header>

      <Card className="pond-card rounded-2xl border-border/70 bg-surface/75 backdrop-blur-xl">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/10 text-2xl font-semibold text-brand">
            {photoUrl ? (
              <Image
                src={photoUrl}
                alt={t("profile.photoAlt")}
                width={80}
                height={80}
                unoptimized
                className="size-full object-cover"
              />
            ) : (
              initial
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold">{user.name}</h2>
            <p className="truncate text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              ref={photoInput}
              id="profile-photo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoChange}
              className="sr-only"
              aria-label={t("profile.changePhoto")}
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => photoInput.current?.click()}
            >
              <Camera aria-hidden />
              {t("profile.changePhoto")}
            </Button>
            {photo ? (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  replacePhoto(null)
                  setNotice(null)
                }}
              >
                {t("profile.removePhoto")}
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card className="pond-card rounded-2xl border-border/70 bg-surface/75 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="size-5 text-brand" aria-hidden />
            {t("profile.personalDetails")}
          </CardTitle>
          <CardDescription>{t("profile.localNotice")}</CardDescription>
        </CardHeader>
        <CardContent>
          {!ready ? (
            <p
              role="status"
              className="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <Loader2 className="size-4 animate-spin" aria-hidden />
              {t("profile.loading")}
            </p>
          ) : (
            <form onSubmit={handleSave} className="space-y-5" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("profile.phone")} htmlFor="profile-phone">
                  <Input
                    id="profile-phone"
                    autoComplete="tel"
                    type="tel"
                    value={fields.phone}
                    onChange={(event) =>
                      updateField("phone", event.target.value)
                    }
                  />
                </Field>
                <Field
                  label={t("profile.dateOfBirth")}
                  htmlFor="profile-birth-date"
                >
                  <Input
                    id="profile-birth-date"
                    autoComplete="bday"
                    type="date"
                    value={fields.dateOfBirth}
                    onChange={(event) =>
                      updateField("dateOfBirth", event.target.value)
                    }
                  />
                </Field>
                <Field label={t("profile.location")} htmlFor="profile-location">
                  <Input
                    id="profile-location"
                    autoComplete="address-level2"
                    value={fields.location}
                    onChange={(event) =>
                      updateField("location", event.target.value)
                    }
                  />
                </Field>
                <Field label={t("profile.address")} htmlFor="profile-address">
                  <Input
                    id="profile-address"
                    autoComplete="street-address"
                    value={fields.address}
                    onChange={(event) =>
                      updateField("address", event.target.value)
                    }
                  />
                </Field>
                <Field label={t("profile.headline")} htmlFor="profile-headline">
                  <Input
                    id="profile-headline"
                    value={fields.headline}
                    onChange={(event) =>
                      updateField("headline", event.target.value)
                    }
                  />
                </Field>
                <Field
                  label={t("profile.education")}
                  htmlFor="profile-education"
                >
                  <Input
                    id="profile-education"
                    value={fields.education}
                    onChange={(event) =>
                      updateField("education", event.target.value)
                    }
                  />
                </Field>
                <Field
                  label={t("profile.portfolio")}
                  htmlFor="profile-portfolio"
                >
                  <Input
                    id="profile-portfolio"
                    type="url"
                    inputMode="url"
                    value={fields.portfolio}
                    onChange={(event) =>
                      updateField("portfolio", event.target.value)
                    }
                  />
                </Field>
                <Field label={t("profile.linkedin")} htmlFor="profile-linkedin">
                  <Input
                    id="profile-linkedin"
                    type="url"
                    inputMode="url"
                    value={fields.linkedin}
                    onChange={(event) =>
                      updateField("linkedin", event.target.value)
                    }
                  />
                </Field>
              </div>
              <Field label={t("profile.skills")} htmlFor="profile-skills">
                <textarea
                  id="profile-skills"
                  className={textAreaClassName}
                  value={fields.skills}
                  onChange={(event) =>
                    updateField("skills", event.target.value)
                  }
                />
              </Field>
              <Field label={t("profile.about")} htmlFor="profile-about">
                <textarea
                  id="profile-about"
                  className={textAreaClassName}
                  value={fields.about}
                  onChange={(event) => updateField("about", event.target.value)}
                />
              </Field>

              {error ? (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              {notice ? (
                <p role="status" className="text-sm text-positive">
                  {notice}
                </p>
              ) : null}
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={!ready || saving}>
                  {saving ? (
                    <Loader2 className="animate-spin" aria-hidden />
                  ) : (
                    <Save aria-hidden />
                  )}
                  {saving ? t("profile.saving") : t("profile.save")}
                </Button>
                {updatedAt ? (
                  <p className="text-xs text-muted-foreground">
                    {t("profile.lastSaved").replace(
                      "{date}",
                      new Date(updatedAt).toLocaleString()
                    )}
                  </p>
                ) : null}
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card className="pond-card rounded-2xl border-border/70 bg-surface/75 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5 text-brand" aria-hidden />
            {t("profile.filesTitle")}
          </CardTitle>
          <CardDescription>{t("profile.filesIntro")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInput}
              type="file"
              multiple
              onChange={(event) => void handleFilesChange(event)}
              className="sr-only"
              aria-label={t("profile.uploadFiles")}
            />
            <Button
              type="button"
              variant="outline"
              disabled={!ready || uploading}
              onClick={() => fileInput.current?.click()}
            >
              {uploading ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <FileText aria-hidden />
              )}
              {uploading ? t("profile.uploading") : t("profile.uploadFiles")}
            </Button>
            <span className="text-xs text-muted-foreground">
              {t("profile.fileLimit").replace(
                "{size}",
                formatBytes(MAX_PROFILE_FILE_BYTES)
              )}
            </span>
          </div>

          {!ready ? (
            <p role="status" className="text-sm text-muted-foreground">
              {t("profile.loading")}
            </p>
          ) : files.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              {t("profile.filesEmpty")}
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border">
              {files.map((file) => (
                <li
                  key={file.id}
                  className="flex min-w-0 flex-wrap items-center gap-3 p-3 sm:p-4"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <FileText className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium break-all">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatBytes(file.size)} ·{" "}
                      {new Date(file.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t("profile.downloadFile").replace(
                      "{name}",
                      file.name
                    )}
                    onClick={() => void handleDownload(file)}
                  >
                    <Download aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t("profile.removeFile").replace(
                      "{name}",
                      file.name
                    )}
                    onClick={() => void handleDelete(file)}
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck
          className="mt-0.5 size-4 shrink-0 text-brand"
          aria-hidden
        />
        {t("profile.privacy")}
      </p>

      <div className="mt-2 flex justify-end border-t border-border pt-5">
        <Button
          type="button"
          size="lg"
          variant="destructive"
          className="min-h-12 px-6 text-base font-semibold shadow-sm"
          onClick={() => setSignOutOpen(true)}
        >
          <LogOut className="size-5" aria-hidden />
          {t("profile.signOut")}
        </Button>
      </div>

      {signOutOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm sm:p-6">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="profile-signout-title"
            aria-describedby="profile-signout-message"
            className="pond-card my-auto w-full max-w-md rounded-2xl border border-border bg-background/95 p-6 shadow-2xl sm:p-7"
          >
            <h2 id="profile-signout-title" className="text-xl font-semibold">Sign Out?</h2>
            <p id="profile-signout-message" className="mt-3 text-base leading-relaxed text-foreground">
              Are you sure you want to sign out of your Prepza account?
            </p>
            {signOutError && <p role="alert" className="mt-3 text-sm text-destructive">{t("signOut.failed")}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" size="lg" variant="outline" disabled={signOutPending} onClick={() => setSignOutOpen(false)}>Cancel</Button>
              <Button type="button" size="lg" variant="destructive" disabled={signOutPending} onClick={() => void handleSignOut()}>
                {signOutPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogOut className="size-4" aria-hidden />}
                Yes, Sign Out
              </Button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </div>
  )
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
    </div>
  )
}
