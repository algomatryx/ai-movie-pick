import { useState, type SubmitEvent } from "react"
import { Clapperboard, Loader2, WandSparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { RecommendationRequest } from "@/types/movie"

const GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Horror",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "Animation",
  "Documentary",
]

const MOODS = [
  "Relaxed",
  "Cozy",
  "Excited",
  "Thoughtful",
  "Romantic",
  "Dark",
  "Uplifting",
  "Nostalgic",
]

const COUNTS = [3, 5, 7, 10]

interface RecommendationFormProps {
  loading: boolean
  /** Requests left today; null until the server has told us. */
  remaining: number | null
  onSubmit: (input: RecommendationRequest) => void
}

export function RecommendationForm({ loading, remaining, onSubmit }: RecommendationFormProps) {
  const [userPrompt, setUserPrompt] = useState("Suggest movies for a rainy night")
  const [genre, setGenre] = useState("Thriller")
  const [mood, setMood] = useState("Relaxed")
  const [count, setCount] = useState("3")

  const limitReached = remaining === 0

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!userPrompt.trim()) return
    onSubmit({ userPrompt: userPrompt.trim(), genre, mood, count: Number(count) })
  }

  return (
    <Card className="shadow-xl shadow-primary/5 ring-foreground/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-heading text-base font-semibold text-primary">
          <Clapperboard className="size-4" />
          Your preferences
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="prompt">What are you in the mood for?</Label>
            <Textarea
              id="prompt"
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder="Suggest movies for a rainy night"
              className="min-h-20 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="genre">Genre</Label>
              <Select value={genre} onValueChange={setGenre}>
                <SelectTrigger id="genre" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GENRES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="mood">Mood</Label>
              <Select value={mood} onValueChange={setMood}>
                <SelectTrigger id="mood" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOODS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="count">How many movies?</Label>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger id="count" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COUNTS.map((c) => (
                  <SelectItem key={c} value={String(c)}>
                    {c} movies
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={loading || limitReached || !userPrompt.trim()}
            className="w-full bg-linear-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700"
          >
            {loading ? <Loader2 className="animate-spin" /> : <WandSparkles />}
            {loading ? "Finding picks…" : "Get recommendations"}
          </Button>
          {remaining !== null && (
            <p className="-mt-2 text-center text-xs text-muted-foreground">
              {limitReached
                ? "Daily limit reached. Come back tomorrow."
                : `${remaining} request${remaining === 1 ? "" : "s"} left today`}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
