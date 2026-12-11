import Link from "next/link"
import { ArrowLeft, ArrowRight, SearchX } from "lucide-react"

export default function NotFound() {
  return (
    <main
      aria-labelledby="not-found-title"
      className="relative z-10 grid min-h-svh place-items-center px-4 py-10 sm:px-6"
    >
      <section className="not-found-card-enter pond-card relative w-full max-w-4xl overflow-hidden rounded-3xl p-6 shadow-[0_24px_80px_rgba(8,36,28,0.22)] backdrop-blur-xl sm:p-10 lg:p-12">
        <div
          aria-hidden="true"
          className="not-found-glow-one pointer-events-none absolute -top-28 -right-20 size-80 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="not-found-glow-two pointer-events-none absolute -bottom-36 -left-24 size-80 rounded-full bg-accent/45 blur-3xl"
        />

        <div className="relative grid items-center gap-8 md:grid-cols-[minmax(12rem,0.8fr)_1.2fr] md:gap-12">
          <div className="relative mx-auto grid aspect-square w-full max-w-56 place-items-center rounded-full border border-border/70 bg-background/45 shadow-inner backdrop-blur-md sm:max-w-64">
            <span className="not-found-orbit absolute inset-3 rounded-full border border-dashed border-primary/30" />
            <div className="not-found-float grid size-24 place-items-center rounded-[2rem] border border-primary/25 bg-primary/15 text-brand shadow-lg sm:size-28">
              <SearchX className="size-12 sm:size-14" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <span className="not-found-badge absolute bottom-2 rounded-full border border-border/70 bg-surface/90 px-4 py-1.5 text-sm font-semibold tracking-[0.22em] text-muted-foreground shadow-sm">
              404
            </span>
          </div>

          <div className="text-center md:text-left">
            <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">
              Page not found
            </p>
            <h1
              id="not-found-title"
              className="display-type mt-3 text-3xl leading-tight font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl"
            >
              This page has drifted away.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base md:mx-0">
              We could not find the page you were looking for. Head back to Prepza
              or browse the tools to find what you need.
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-surface/75 px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm backdrop-blur-md transition hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to home
              </Link>
              <Link
                href="/tools"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_8px_22px_rgba(63,122,83,0.2)] transition hover:-translate-y-0.5 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Browse all tools
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
