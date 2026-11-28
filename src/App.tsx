import { useRef, useState } from "react"
import { AlertCircle, Clapperboard, Sparkles } from "lucide-react"

import { MovieCard } from "@/components/movie-card"
import { MovieCardSkeleton } from "@/components/movie-card-skeleton"
import { RecommendationForm } from "@/components/recommendation-form"
import { getRecommendations, RateLimitError } from "@/lib/api"
import type { Movie, RecommendationRequest } from "@/types/movie"

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pendingCount, setPendingCount] = useState(3)
  const [remaining, setRemaining] = useState<number | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  async function handleSubmit(input: RecommendationRequest) {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)
    setPendingCount(input.count)

    try {
      const result = await getRecommendations(input, controller.signal)
      setMovies(result.movies)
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
    <div className="min-h-svh bg-background">
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <header className="mb-10 flex flex-col items-center gap-4 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium text-primary shadow-sm">
            <Sparkles className="size-3.5 text-amber-500" />
            AI Powered Movie Recommendations
          </span>
          <h1 className="bg-linear-to-r from-violet-600 to-indigo-600 bg-clip-text font-heading text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
            Top Movie Picks by AI, Just for You
          </h1>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
          <div className="lg:sticky lg:top-6">
            <RecommendationForm loading={loading} remaining={remaining} onSubmit={handleSubmit} />
          </div>

          <section aria-live="polite">
            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                <AlertCircle className="size-4 shrink-0" />
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {Array.from({ length: pendingCount }).map((_, i) => (
                  <MovieCardSkeleton key={i} />
                ))}
              </div>
            ) : movies.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {movies.map((movie, i) => (
                  <MovieCard key={`${movie.title}-${movie.year}`} movie={movie} index={i} />
                ))}
              </div>
            ) : (
              <EmptyState />
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
      <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <Clapperboard className="size-6" />
      </div>
      <h2 className="font-heading text-lg font-semibold">Your picks will appear here</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        Set your genre, mood, and describe what you want — then hit Get recommendations.
      </p>
    </div>
  )
}
