const base = process.env.PROBE_BASE ?? "http://localhost:3000"

const routes = [
  "/",
  "/add-page-numbers",
  "/add-watermark",
  "/age-calculator",
  "/assignment-tracker",
  "/average-calculator",
  "/bulk-image-resizer",
  "/business-card-maker",
  "/career-guide",
  "/character-counter",
  "/color-picker",
  "/complaint-letter-maker",
  "/compress-pdf",
  "/countdown-calculator",
  "/cover-page",
  "/crop-pdf",
  "/cv-builder",
  "/daily-planner",
  "/days-between-dates",
  "/declaration-letter-maker",
  "/delete-pdf-pages",
  "/document-tools",
  "/email-templates",
  "/event-countdown",
  "/exam-countdown",
  "/extract-pdf-pages",
  "/find-and-replace",
  "/focus",
  "/fraction-calculator",
  "/goal-tracker",
  "/gpa-calculator",
  "/grade-tracker",
  "/habit-tracker",
  "/hex-to-rgb",
  "/homework-tracker",
  "/image-background-color-changer",
  "/image-border-maker",
  "/image-compressor",
  "/image-cropper",
  "/image-dimension-checker",
  "/image-flipper",
  "/image-kb-controller",
  "/image-resizer",
  "/image-rotator",
  "/image-to-pdf",
  "/image-tools",
  "/jpg-to-pdf",
  "/jpg-to-png",
  "/leave-application-maker",
  "/merge-pdf",
  "/monthly-planner",
  "/notes-manager",
  "/passport-photo-maker",
  "/pdf-page-counter",
  "/pdf-page-tools",
  "/pdf-security",
  "/pdf-studio",
  "/pdf-to-jpg",
  "/pdf-to-word",
  "/percentage-calculator",
  "/photo-maker",
  "/png-to-jpg",
  "/productivity",
  "/productivity-extras",
  "/profit-loss-calculator",
  "/protect-pdf",
  "/ratio-calculator",
  "/recommendation-letter-template",
  "/reminder-manager",
  "/remove-duplicate-lines",
  "/remove-extra-spaces",
  "/reorder-pdf-pages",
  "/rotate-pdf",
  "/salary-calculator",
  "/savings-calculator",
  "/scientific-calculator",
  "/semester-planner",
  "/sentence-counter",
  "/sign-in",
  "/sign-up",
  "/signature-resizer",
  "/split-pdf",
  "/study-planner",
  "/tax-calculator",
  "/text-case-converter",
  "/text-tools",
  "/thank-you-letter-maker",
  "/timetable-generator",
  "/todo-list",
  "/typing-speed-test",
  "/unlock-pdf",
  "/webp-converter",
  "/weekly-planner",
  "/word-counter",
  "/word-to-pdf",
  "/working-days-calculator",
]

const failures = []
const seenErrors = []
const signal = () => AbortSignal.timeout(20000)

for (const route of routes) {
  try {
    const res = await fetch(base + route, { redirect: "manual", signal: signal() })
    const html = await res.text()
    if (res.status >= 400) {
      failures.push({ route, status: res.status, text: html.slice(0, 300) })
    }
    const markers = html.match(
      /Unhandled Runtime Error|Module not found|Hydration failed|__next_error__|Application error/g
    )
    if (markers) {
      seenErrors.push({ route, markers: [...new Set(markers)] })
      const { writeFileSync } = await import("node:fs")
      writeFileSync(`scripts/route-${route.replace(/[^a-z0-9]+/gi, "_")}.html`, html)
    }
  } catch (err) {
    failures.push({ route, status: 0, text: String(err) })
  }
}

console.log(JSON.stringify({ failures, seenErrors }, null, 2))
