import { useState, type KeyboardEvent, type SubmitEvent } from "react"
import { Loader2, WandSparkles } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { RecommendationRequest } from "@/types/movie"

const PROMPT_IDEAS = [
  "Movies for a rainy night in",
  "A fun pick for date night",
  "Something the whole family will enjoy",
  "Mind-bending films with a big twist",
  "Hidden gems most people haven't seen",
]

const GENRES = ["Any", "Action", "Comedy", "Drama", "Horror", "Romance", "Sci-Fi", "Thriller", "Animation", "Documentary"]
const MOODS = ["Any", "Relaxed", "Cozy", "Excited", "Thoughtful", "Romantic", "Dark", "Uplifting", "Nostalgic"]
const COUNTS = [2, 4, 6, 8, 10]
const MAX_PROMPT = 500
const DAILY_LIMIT = 3

interface RecommendationFormProps {
  loading: boolean
  /** Requests left today; null until the server has told us. */
  remaining: number | null
  onSubmit: (input: RecommendationRequest) => void
}

function ChipGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const selected = option === value
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
              )}
            >
              {option}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

function QuotaMeter({ remaining }: { remaining: number }) {
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
      <div className="flex gap-1" aria-hidden>
        {Array.from({ length: DAILY_LIMIT }).map((_, i) => (
          <span
            key={i}
            className={cn("h-1.5 w-5 rounded-full", i < remaining ? "bg-primary" : "bg-muted")}
          />
        ))}
      </div>
      {remaining === 0
        ? "Daily limit reached. Come back tomorrow."
        : `${remaining} of ${DAILY_LIMIT} requests left today`}
    </div>
  )
}

export function RecommendationForm({ loading, remaining, onSubmit }: RecommendationFormProps) {
  const [userPrompt, setUserPrompt] = useState(PROMPT_IDEAS[0])
  const [genre, setGenre] = useState("Any")
  const [mood, setMood] = useState("Relaxed")
  const [count, setCount] = useState(4)

  const limitReached = remaining === 0
  const canSubmit = !loading && !limitReached && userPrompt.trim().length > 0

  function submit() {
    if (!canSubmit) return
    onSubmit({ userPrompt: userPrompt.trim(), genre, mood, count })
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    submit()
  }

  // Ctrl/Cmd + Enter submits from the textarea.
  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <Card className="shadow-xl shadow-primary/5 dark:shadow-none">
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="prompt">What are you in the mood for?</Label>
            <Textarea
              id="prompt"
              value={userPrompt}
              maxLength={MAX_PROMPT}
              onChange={(e) => setUserPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Feel-good movies like Paddington"
              className="min-h-24 resize-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {PROMPT_IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setUserPrompt(idea)}
                  className="rounded-md bg-muted px-2 py-1 text-left text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {idea}
                </button>
              ))}
            </div>
          </div>

          <ChipGroup label="Genre" options={GENRES} value={genre} onChange={setGenre} />
          <ChipGroup label="Mood" options={MOODS} value={mood} onChange={setMood} />

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">How many movies?</legend>
            <div className="grid grid-cols-5 gap-1 rounded-lg bg-muted p-1">
              {COUNTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={count === c}
                  onClick={() => setCount(c)}
                  className={cn(
                    "rounded-md py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    count === c
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col gap-3">
            <Button
              type="submit"
              size="lg"
              disabled={!canSubmit}
              className="h-11 w-full bg-linear-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700"
            >
              {loading ? <Loader2 className="animate-spin" /> : <WandSparkles />}
              {loading ? "Finding your picks…" : "Get recommendations"}
            </Button>
            {remaining !== null ? (
              <QuotaMeter remaining={remaining} />
            ) : (
              <p className="text-center text-xs text-muted-foreground">
                {DAILY_LIMIT} free requests per day · <kbd className="font-sans">⌘/Ctrl + Enter</kbd> to submit
              </p>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
