import type {
  Movie,
  RecommendationRequest,
  RecommendationResponse,
} from "@/types/movie"

// Same origin: served by the Vercel function in /api (or the Vite dev plugin locally).
const API_URL = ""

export class RateLimitError extends Error {}

export interface RecommendationResult {
  movies: Movie[]
  /** Requests left today, from the RateLimit-Remaining header (null if absent). */
  remaining: number | null
}

function readRemaining(res: Response): number | null {
  const value = res.headers.get("RateLimit-Remaining")
  return value === null ? null : Number(value)
}

export async function getRecommendations(
  input: RecommendationRequest,
  signal?: AbortSignal
): Promise<RecommendationResult> {
  const res = await fetch(`${API_URL}/api/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const message = body?.error ?? `Request failed (${res.status})`
    if (res.status === 429) throw new RateLimitError(message)
    throw new Error(message)
  }

  const data: RecommendationResponse = await res.json()
  const movies = data?.result?.movies
  if (!Array.isArray(movies)) {
    throw new Error("Unexpected response from the server. Is the backend up to date?")
  }
  return { movies, remaining: readRemaining(res) }
}
