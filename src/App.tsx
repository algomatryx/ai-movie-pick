import { useRef, useState } from "react"
import {
  AlertCircle,
  Check,
  Clapperboard,
  Copy,
  Film,
  Heart,
  ListChecks,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react"

import { MovieCard } from "@/components/movie-card"
import { MovieCardSkeleton } from "@/components/movie-card-skeleton"
import { RecommendationForm } from "@/components/recommendation-form"
import { FaqSection } from "@/components/faq-section"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { structuredData } from "@/content/site"
import { getRecommendations, RateLimitError } from "@/lib/api"
import type { Movie, RecommendationRequest } from "@/types/movie"

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [lastRequest, setLastRequest] = useState<RecommendationRequest | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pendingCount, setPendingCount] = useState(4)
  const [remaining, setRemaining] = useState<number | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const resultsRef = useRef<HTMLElement | null>(null)

  async function handleSubmit(input: RecommendationRequest) {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)
    setPendingCount(input.count)

    // On small screens the results are below the form; bring them into view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }))
    }

    try {
      const result = await getRecommendations(input, controller.signal)
      setMovies(result.movies)
      setLastRequest(input)
      setRemaining(result.remaining)
    } catch (err) {
      if (controller.signal.aborted) return
      if (err instanceof RateLimitError) setRemaining(0)
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      if (abortRef.current === controller) setLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <script
        type="application/ld+json"
        // Structured data for search & answer engines (prerendered into the HTML).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()).replace(/</g, "\\u003c") }}
      />
      <TopBar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-6">
        <div className="flex flex-col items-center gap-3 py-10 text-center sm:py-12">
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium text-primary shadow-sm">
            <Sparkles className="size-3.5 text-amber-500" />
            AI Powered Movie Recommendations
          </span>
          <h1 className="max-w-2xl bg-linear-to-r from-violet-600 to-indigo-600 bg-clip-text font-heading text-4xl font-bold tracking-tight text-transparent sm:text-5xl dark:from-violet-300 dark:to-indigo-300">
            Top Movie Picks by AI, Just for You
          </h1>
          <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
            Describe what you feel like watching, choose a genre and mood, and get a short list
            of films worth your evening.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[380px_1fr] lg:gap-8">
          <div className="lg:sticky lg:top-20">
            <RecommendationForm loading={loading} remaining={remaining} onSubmit={handleSubmit} />
          </div>

          <section ref={resultsRef} aria-live="polite" aria-busy={loading} className="scroll-mt-20">
            {error && <ErrorAlert message={error} />}

            {loading ? (
              <>
                <ResultsHeader title="Finding your picks…" />
                <div className="grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: pendingCount }).map((_, i) => (
                    <MovieCardSkeleton key={i} />
                  ))}
                </div>
              </>
            ) : movies.length > 0 && lastRequest ? (
              <>
                <ResultsHeader
                  title={`${movies.length} picks for you`}
                  subtitle={[
                    lastRequest.genre !== "Any" && lastRequest.genre,
                    lastRequest.mood !== "Any" && lastRequest.mood,
                    `“${lastRequest.userPrompt}”`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  action={
                    <div className="flex gap-2">
                      <CopyListButton movies={movies} />
                      {remaining !== 0 && (
                        <Button variant="outline" size="sm" onClick={() => handleSubmit(lastRequest)}>
                          <RotateCcw />
                          More like this
                        </Button>
                      )}
                    </div>
                  }
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  {movies.map((movie, i) => (
                    <MovieCard key={`${movie.title}-${movie.year}`} movie={movie} index={i} />
                  ))}
                </div>
              </>
            ) : (
              <EmptyState />
            )}
          </section>
        </div>
        <FaqSection />
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
          <span className="inline-flex items-center gap-1">
            Made with
            <Heart className="size-3.5 fill-rose-500 text-rose-500" aria-label="love" />
            by
            <FooterLink href="https://algomatryx.com">Algo Matryx</FooterLink>
          </span>
          <span aria-hidden>·</span>
          <span>
            Concept by <FooterLink href="https://mofizul.com">Mofizul</FooterLink>
          </span>
        </p>
        <p className="mt-2 opacity-80">AI suggestions can be wrong, so double-check before you watch.</p>
      </footer>
    </div>
  )
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
    >
      {children}
    </a>
  )
}

function TopBar() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2 font-heading text-base font-bold">
          <span className="flex size-7 items-center justify-center rounded-lg bg-linear-to-br from-violet-600 to-indigo-600 text-white">
            <Clapperboard className="size-4" />
          </span>
          AI Movie Picks
        </a>
        <nav aria-label="Main" className="flex items-center gap-3">
          <a href="#faq" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            FAQ
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}

function ResultsHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-heading text-xl font-semibold">{title}</h2>
        {subtitle && <p className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mb-4 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
      <div>
        <p className="font-medium text-destructive">Couldn't get recommendations</p>
        <p className="mt-0.5 text-foreground/80">{message}</p>
      </div>
    </div>
  )
}

function CopyListButton({ movies }: { movies: Movie[] }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    const text = movies.map((m, i) => `${i + 1}. ${m.title} (${m.year})`).join("\n")
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard not available (e.g. insecure context); silently ignore.
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={copy}>
      {copied ? <Check /> : <Copy />}
      {copied ? "Copied" : "Copy list"}
    </Button>
  )
}

const STEPS = [
  { Icon: Film, title: "Describe it", text: "Tell us what you feel like watching, or tap an idea." },
  { Icon: SlidersHorizontal, title: "Tune it", text: "Pick a genre, a mood and how many movies you want." },
  { Icon: ListChecks, title: "Watch it", text: "Get picks with reasons, trailers and where to stream." },
]

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-8 rounded-2xl border border-dashed px-6 py-12 text-center sm:py-16">
      <div className="flex flex-col items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Clapperboard className="size-6" />
        </div>
        <h2 className="font-heading text-xl font-semibold">Your picks will appear here</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Fill in your preferences and hit <span className="font-medium text-foreground">Get recommendations</span>.
        </p>
      </div>
      <ol className="grid w-full max-w-2xl gap-3 text-left sm:grid-cols-3">
        {STEPS.map(({ Icon, title, text }, i) => (
          <li key={title} className="rounded-xl bg-muted/60 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <Icon className="size-4 text-primary" />
              {i + 1}. {title}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
