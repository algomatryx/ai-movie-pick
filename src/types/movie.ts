// Mirrors backend/src/schemas/movie.schema.ts
export interface Movie {
  title: string
  year: number
  genre: string
  cast: string[] | null
  reason: string | null
  rating: number | null
}

export interface RecommendationRequest {
  userPrompt: string
  genre: string
  mood: string
  count: number
}

export interface RecommendationResponse {
  result: {
    movies: Movie[]
  }
}
