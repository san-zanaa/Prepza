"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight,
  BriefcaseBusiness,
  Compass,
  Download,
  Laptop,
  Map,
  Palette,
  School,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { careers, groups, type CareerGroup } from "@/data/career-guide/catalog"
import {
  emptyAssessment,
  type Assessment,
} from "@/data/career-guide/assessment"
import { getInterviews } from "@/data/career-guide/interviews"
import { buildRoadmap, type Roadmap } from "@/lib/career-guide/roadmap"
import {
  emptyProgress,
  toggleId,
  type Draft,
  type SavedPlan,
} from "@/lib/career-guide/storage"
import { saveDraft, updatePlan, useCareerGuide } from "@/hooks/useCareerGuide"
import { AssessmentProfile, AssessmentWizard } from "./AssessmentWizard"
import { CareerPicker } from "./CareerPicker"
import { InterviewPreparation } from "./InterviewPreparation"
import { MonthlyChecklist } from "./MonthlyChecklist"
import {
  ResourcesSection,
  RoadmapOverview,
  SkillsSection,
} from "./RoadmapSections"
import { action, panel, useCareerText } from "./shared"

const icons = {
  technology: Laptop,
  creative: Palette,
  business: BriefcaseBusiness,
  public: School,
}
const sections = [
  "checklist",
  "skills",
  "resources",
  "interview",
  "profile",
] as const
type Section = (typeof sections)[number]
type Confirmation =
  | { type: "replace"; profile: Assessment; planId: string }
  | { type: "reset" | "resetProgress"; planId: string }

function Landing({
  draft,
  onStart,
}: {
  draft: Draft | null
  onStart: (career?: string) => void
}) {
  const { label, language, number } = useCareerText()
  const [explore, setExplore] = useState(false)
  const [career, setCareer] = useState("")
  const exploration = useRef<HTMLElement>(null)
  return (
    <>
      <header className="grid gap-6 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-center">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-brand">
            <Compass aria-hidden className="size-4" />
            {label("sixMonths")}
          </span>
          <h1 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {label("tagline")}
          </h1>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
            {label("intro")}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" className={action} onClick={() => onStart()}>
              {label(draft ? "resumeDraft" : "build")}{" "}
              <ArrowRight aria-hidden />
            </Button>
            <Button
              type="button"
              className={action}
              variant="outline"
              onClick={() => {
                setExplore(true)
                requestAnimationFrame(() => {
                  exploration.current?.focus()
                  exploration.current?.scrollIntoView({ block: "nearest" })
                })
              }}
            >
              {label("explore")}
            </Button>
          </div>
        </div>
        <div className="hidden rounded-2xl border border-border bg-background p-5 lg:block">
          <div className="flex items-center gap-2 font-semibold">
            <Map aria-hidden className="size-5 text-brand" />
            {label("timeline")}
          </div>
          <ol className="mt-4 grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }, (_, index) => (
              <li
                key={index}
                className="rounded-lg border border-border bg-surface px-2 py-3 text-center text-xs"
              >
                {label("month")} {number(index + 1)}
              </li>
            ))}
          </ol>
        </div>
      </header>
      <section
        ref={exploration}
        tabIndex={-1}
        aria-labelledby="career-explore-title"
        className="space-y-3 focus:outline-none"
      >
        <h2 id="career-explore-title" className="text-lg font-semibold">
          {label("explore")}
        </h2>
        {explore ? (
          <div className={panel}>
            <CareerPicker selected={career} onChange={setCareer} />
            <Button
              type="button"
              className={action}
              onClick={() => onStart(career)}
              disabled={!career}
            >
              {label("build")}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {(Object.keys(groups) as CareerGroup[]).map((group) => {
              const Icon = icons[group]
              const examples = careers
                .filter((item) => item.group === group)
                .slice(0, 3)
              return (
                <article
                  key={group}
                  className="space-y-2 rounded-xl border border-border bg-surface p-4"
                >
                  <Icon aria-hidden className="size-5 text-brand" />
                  <h3 className="font-semibold">{groups[group][language]}</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {examples.map((item) => (
                      <li key={item.id}>{item.title[language]}</li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </>
  )
}

function Confirm({
  confirmation,
  onClose,
  onConfirm,
  onExport,
}: {
  confirmation: Confirmation
  onClose: () => void
  onConfirm: () => void
  onExport: () => void
}) {
  const { label } = useCareerText()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const current = dialog.current
    current?.showModal()
    return () => current?.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      aria-labelledby="career-confirm-heading"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-2xl border border-border bg-surface p-5 text-foreground shadow-xl backdrop:bg-black/55"
    >
      <h2 id="career-confirm-heading" className="text-lg font-semibold">
        {label(
          confirmation.type === "replace" ? "generate" : confirmation.type
        )}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {label(
          confirmation.type === "replace"
            ? "replace"
            : confirmation.type === "reset"
              ? "resetPrompt"
              : "progressPrompt"
        )}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          className={action}
          autoFocus
          onClick={onClose}
        >
          {label("cancel")}
        </Button>
        {confirmation.type !== "resetProgress" && (
          <Button
            type="button"
            variant="outline"
            className={action}
            onClick={onExport}
          >
            <Download aria-hidden />
            {label("export")}
          </Button>
        )}
        <Button
          type="button"
          variant={confirmation.type === "replace" ? "default" : "destructive"}
          className={action}
          onClick={onConfirm}
        >
          {label(
            confirmation.type === "replace" ? "generate" : confirmation.type
          )}
        </Button>
      </div>
    </dialog>
  )
}

function PlanDashboard({
  plan,
  roadmap,
  onEdit,
  onNew,
  onConfirm,
  onExport,
}: {
  plan: SavedPlan
  roadmap: Roadmap
  onEdit: (step: number) => void
  onNew: () => void
  onConfirm: (type: "reset" | "resetProgress") => void
  onExport: () => void
}) {
  const { label } = useCareerText()
  const [section, setSection] = useState<Section>("checklist")
  const questions = useMemo(
    () => getInterviews(roadmap.career),
    [roadmap.career]
  )
  const modify = (change: (current: SavedPlan) => SavedPlan) =>
    updatePlan((current) =>
      current?.id === plan.id ? change(current) : current
    )
  const mark =
    (field: "completed" | "learned" | "practiced") =>
    (id: string, checked: boolean) =>
      modify((current) => ({
        ...current,
        [field]: toggleId(current[field], id, checked),
      }))

  return (
    <>
      <RoadmapOverview roadmap={roadmap} plan={plan} />
      <nav
        aria-label={label("overview")}
        className="flex flex-wrap gap-1 rounded-xl border border-border bg-surface p-1"
      >
        {sections.map((item) => (
          <Button
            key={item}
            type="button"
            aria-current={item === section ? "page" : undefined}
            className={action}
            variant={section === item ? "default" : "ghost"}
            onClick={() => setSection(item)}
          >
            {label(item)}
          </Button>
        ))}
      </nav>
      {section === "checklist" && (
        <MonthlyChecklist
          plan={plan}
          roadmap={roadmap}
          onMonth={(month) => modify((current) => ({ ...current, month }))}
          onComplete={mark("completed")}
        />
      )}
      {section === "skills" && (
        <SkillsSection
          roadmap={roadmap}
          learned={plan.learned}
          onChange={mark("learned")}
        />
      )}
      {section === "resources" && <ResourcesSection roadmap={roadmap} />}
      {section === "interview" && (
        <InterviewPreparation
          questions={questions}
          practiced={plan.practiced}
          onPractice={mark("practiced")}
        />
      )}
      {section === "profile" && (
        <section className={panel}>
          <h2 className="text-lg font-semibold">{label("profile")}</h2>
          <AssessmentProfile profile={plan.profile} edit={onEdit} />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className={action} onClick={onNew}>
              {label("new")}
            </Button>
            <Button variant="outline" className={action} onClick={onExport}>
              <Download aria-hidden />
              {label("export")}
            </Button>
            <Button
              variant="outline"
              className={action}
              onClick={() => onConfirm("resetProgress")}
            >
              {label("resetProgress")}
            </Button>
            <Button
              variant="destructive"
              className={action}
              onClick={() => onConfirm("reset")}
            >
              {label("reset")}
            </Button>
          </div>
        </section>
      )}
    </>
  )
}

export function CareerGuideTool() {
  const { label } = useCareerText()
  const { ready, failed, plan, draft } = useCareerGuide()
  const [editing, setEditing] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState(false)
  const [confirmation, setConfirmation] = useState<Confirmation>()
  const content = useRef<HTMLDivElement>(null)
  const roadmap = plan?.roadmap
  const focusContent = () =>
    requestAnimationFrame(() => content.current?.focus())

  function openDraft(next: Draft) {
    setError(false)
    saveDraft(next)
    setEditing(true)
    focusContent()
  }

  function closeDraft() {
    setEditing(false)
    focusContent()
  }

  function exportPlan() {
    if (!plan || !roadmap) return
    const file = new Blob(
      [
        JSON.stringify(
          { ...plan, roadmap, interviews: getInterviews(roadmap.career) },
          null,
          2
        ),
      ],
      { type: "application/json" }
    )
    const url = URL.createObjectURL(file)
    const link = document.createElement("a")
    link.href = url
    link.download = "prepza-career-roadmap.json"
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  async function generate(profile: Assessment, expectedId?: string) {
    setError(false)
    setGenerating(true)
    try {
      // Yield a paint before building the roadmap and committing browser storage.
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => window.setTimeout(resolve, 0))
      )
      const next: SavedPlan = {
        version: 1,
        id: crypto.randomUUID(),
        profile,
        roadmap: buildRoadmap(profile),
        ...emptyProgress(),
      }
      let saved = false
      updatePlan((current) => {
        if (current?.id !== expectedId) {
          if (current) {
            setConfirmation({ type: "replace", profile, planId: current.id })
            return current
          }
        }
        saved = true
        return next
      })
      if (saved) {
        saveDraft(null)
        closeDraft()
      }
    } catch {
      setError(true)
    } finally {
      setGenerating(false)
    }
  }

  function confirm() {
    if (!confirmation) return
    setConfirmation(undefined)
    if (confirmation.type === "replace") {
      void generate(confirmation.profile, confirmation.planId)
    } else {
      let reset = false
      updatePlan((current) => {
        if (current?.id !== confirmation.planId) return current
        reset = true
        return confirmation.type === "reset"
          ? null
          : { ...current, ...emptyProgress() }
      })
      if (reset && confirmation.type === "reset") saveDraft(null)
      focusContent()
    }
  }

  return (
    <div
      ref={content}
      tabIndex={-1}
      className="mx-auto grid w-full max-w-5xl min-w-0 gap-5 focus:outline-none"
    >
      {failed && (
        <p
          role="alert"
          className="rounded-xl border border-border bg-surface p-3 text-sm"
        >
          {label("storage")}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive bg-surface p-3 text-sm text-destructive"
        >
          {label("dashError")}
        </p>
      )}
      {!ready ? (
        <p role="status" className={panel}>
          {label("loading")}
        </p>
      ) : editing && draft ? (
        <AssessmentWizard
          draft={draft}
          onDraft={saveDraft}
          onCancel={closeDraft}
          generating={generating}
          onGenerate={(profile) => {
            if (plan)
              setConfirmation({ type: "replace", profile, planId: plan.id })
            else void generate(profile)
          }}
        />
      ) : plan && roadmap ? (
        <>
          {draft && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                className={action}
                onClick={() => openDraft(draft)}
              >
                {label("resumeDraft")}
              </Button>
            </div>
          )}
          <PlanDashboard
            key={plan.id}
            plan={plan}
            roadmap={roadmap}
            onEdit={(step) => openDraft({ profile: plan.profile, step })}
            onNew={() => openDraft({ profile: emptyAssessment, step: 0 })}
            onConfirm={(type) => setConfirmation({ type, planId: plan.id })}
            onExport={exportPlan}
          />
        </>
      ) : (
        <Landing
          draft={draft}
          onStart={(career) =>
            openDraft(
              career
                ? {
                    profile: { ...(draft?.profile ?? emptyAssessment), career },
                    step: 0,
                  }
                : (draft ?? { profile: emptyAssessment, step: 0 })
            )
          }
        />
      )}
      {ready && !failed && (
        <p className="text-sm text-muted-foreground">{label("local")}</p>
      )}
      {confirmation && (
        <Confirm
          confirmation={confirmation}
          onClose={() => setConfirmation(undefined)}
          onConfirm={confirm}
          onExport={exportPlan}
        />
      )}
    </div>
  )
}
