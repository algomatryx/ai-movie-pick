import { z } from 'zod';

// zod schema for validating movie data
// langchain services will use this schema to shape the model's output.
// OpenAI structured output (strict mode) requires every field to be present,
// so "optional" fields use .nullable() instead of .optional().
export const movieSchema = z.object({
  title: z.string().describe("The title of the movie"),
  year: z.number().int().describe("The release year of the movie"),
  genre: z.string().describe("The genre of the movie"),
  // Descriptions double as length limits for the model, keeping output tokens low.
  cast: z.array(z.string()).max(2).nullable().describe("Top 2 cast members only, or null"),
  reason: z.string().nullable().describe("One sentence, max 20 words, on why it fits the request, or null"),
  rating: z.number().min(0).max(10).nullable().describe("Rating of the movie (0-10), or null"),
});

export const recommendedMoviesSchema = z.object({
  movies: z.array(movieSchema).describe("List of recommended movies"),
});

export type Movie = z.infer<typeof movieSchema>;
export type RecommendedMovies = z.infer<typeof recommendedMoviesSchema>;
