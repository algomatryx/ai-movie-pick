import { Star, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Movie } from "@/types/movie"

interface MovieCardProps {
  movie: Movie
  index: number
}

export function MovieCard({ movie, index }: MovieCardProps) {
  return (
    <Card className="h-full transition-shadow hover:shadow-lg hover:shadow-primary/5">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-sm font-semibold text-accent-foreground">
              {index + 1}
            </span>
            <div>
              <CardTitle className="font-heading text-lg leading-tight">
                {movie.title}
              </CardTitle>
              <p className="mt-0.5 text-sm text-muted-foreground">{movie.year}</p>
            </div>
          </div>
          {movie.rating != null && (
            <span className="flex shrink-0 items-center gap-1 text-sm font-medium">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              {movie.rating.toFixed(1)}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">{movie.genre}</Badge>
        </div>
        {movie.reason && (
          <p className="text-sm leading-relaxed text-muted-foreground">{movie.reason}</p>
        )}
        {movie.cast && movie.cast.length > 0 && (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Users className="mt-px size-3.5 shrink-0" />
            {movie.cast.join(", ")}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
