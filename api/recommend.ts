// Vercel serverless function: POST /api/recommend
// Runs on the server, so OPENAI_API_KEY is never sent to the browser.
// In local dev, the Vite plugin in vite.config.ts runs this same file.
import { z } from "zod"

import { getStructuredRecommendations } from "../server/langchain.service.js"
import {
  consumeRequest,
  DAILY_LIMIT,
  getClientIp,
  rateLimitHeaders,
  refundRequest,
} from "../server/rate-limit.js"

const requestSchema = z.object({
  userPrompt: z.string().trim().min(1).max(500),
  genre: z.string().trim().min(1).max(50),
  mood: z.string().trim().min(1).max(50),
  count: z.coerce.number().int().min(1).max(10),
})

function json(data: unknown, status: number, headers: Record<string, string> = {}) {
  return Response.json(data, { status, headers })
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: "Invalid JSON body" }, 400)
  }

  // Validate before counting, so a bad request doesn't use up the quota.
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: "Invalid request: userPrompt, genre, mood and count (1-10) are required" }, 400)
  }

  const clientId = getClientIp(request)
  const limit = await consumeRequest(clientId)

  if (!limit.allowed) {
    return json(
      {
        error: `Daily limit reached: you can get recommendations ${DAILY_LIMIT} times per day. Please try again tomorrow.`,
      },
      429,
      rateLimitHeaders(limit)
    )
  }

  try {
    const result = await getStructuredRecommendations(parsed.data)
    return json({ result }, 200, rateLimitHeaders(limit))
  } catch (error) {
    console.error("Error fetching recommendations:", error)
    // Failed requests don't count against the daily limit.
    await refundRequest(clientId)
    return json(
      { error: "Internal server error" },
      500,
      rateLimitHeaders({ ...limit, remaining: limit.remaining + 1 })
    )
  }
}
