"use client"

import { Clock3, Pause, Play, Square } from "lucide-react"
import Link from "next/link"
import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useTranslations } from "@/contexts/PreferencesContext"
import { localizeNumber } from "@/data/translations"
import type { useStudyTimer } from "@/hooks/useStudyTimer"

export function StudyTimer({
  controller,
  blocked,
  subjects,
}: {
  controller: ReturnType<typeof useStudyTimer>
  blocked: boolean
  subjects: string[]
}) {
  const { t, language } = useTranslations()
  const [subject, setSubject] = useState("")
  const subjectsId = useId()
  const {
    timer,
    running,
    saving,
    error,
    start,
    toggle,
    finish,
    seconds,
    limit,
  } = controller
  const digits = (value: number) =>
    localizeNumber(value, language).padStart(2, localizeNumber(0, language))
  const time = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map(digits)
    .join(":")

  return (
    <Card className="pond-card rounded-3xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock3 className="size-4 text-brand" aria-hidden />
          {t("study.timer")}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p
          role="timer"
          aria-label={t("study.elapsed")}
          className="text-4xl font-semibold tracking-tight tabular-nums"
        >
          {time}
        </p>
        {seconds === limit && !timer?.pending && (
          <p className="text-sm text-muted-foreground">
            {t("study.timerLimit")}
          </p>
        )}
        {timer ? (
          timer.subject && (
            <p className="text-sm break-words text-muted-foreground">
              {timer.subject}
            </p>
          )
        ) : (
          <label className="flex flex-col gap-1.5 text-sm">
            {t("study.subject")}
            <Input
              value={subject}
              maxLength={40}
              list={subjects.length ? subjectsId : undefined}
              onChange={(event) => setSubject(event.target.value)}
            />
            {subjects.length > 0 && (
              <datalist id={subjectsId}>
                {subjects.map((value) => (
                  <option key={value} value={value} />
                ))}
              </datalist>
            )}
          </label>
        )}
        <div className="flex flex-wrap gap-2">
          {!timer ? (
            <Button
              type="button"
              size="lg"
              disabled={blocked}
              onClick={() => start(subject)}
            >
              <Play aria-hidden />
              {t("study.start")}
            </Button>
          ) : (
            <>
              {!timer.pending && (
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  disabled={!running && (seconds === limit || blocked)}
                  onClick={toggle}
                >
                  {running ? <Pause aria-hidden /> : <Play aria-hidden />}
                  {t(running ? "study.pause" : "study.resume")}
                </Button>
              )}
              <Button
                type="button"
                size="lg"
                disabled={saving}
                onClick={() => void finish()}
              >
                <Square aria-hidden />
                {t(
                  saving
                    ? "study.saving"
                    : timer.pending
                      ? "study.retry"
                      : "study.finish"
                )}
              </Button>
            </>
          )}
        </div>
        {!running && blocked && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("study.timerBusy")}
          </p>
        )}
        {error && (error !== "busy" || !blocked) && (
          <div role="alert" className="text-sm text-destructive">
            {t(
              error === "short"
                ? "study.tooShort"
                : error === "auth"
                  ? "study.signInRequired"
                  : error === "busy"
                    ? "study.timerBusy"
                    : "study.sessionError"
            )}
            {error === "auth" && (
              <Link className="ms-2 underline" href="/sign-in">
                {t("auth.signIn")}
              </Link>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
