import { ExternalLink, Play, Star, Tv, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import type { Movie } from "@/types/movie"

interface MovieCardProps {
  movie: Movie
  index: number
}

const search = (base: string, q: string) => `${base}${encodeURIComponent(q)}`

export function MovieCard({ movie, index }: MovieCardProps) {
  const query = `${movie.title} ${movie.year}`
  const links = [
    { label: "Trailer", Icon: Play, href: search("https://www.youtube.com/results?search_query=", `${query} trailer`) },
    { label: "Where to watch", Icon: Tv, href: search("https://www.justwatch.com/us/search?q=", movie.title) },
    { label: "IMDb", Icon: ExternalLink, href: search("https://www.imdb.com/find/?q=", query) },
  ]

  return (
    <Card className="h-full transition-shadow hover:shadow-lg hover:shadow-primary/5 dark:hover:ring-primary/30">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-sm font-semibold text-accent-foreground">
              {index + 1}
            </span>
            <div className="min-w-0">
              <CardTitle className="font-heading text-lg leading-tight">{movie.title}</CardTitle>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                <span>{movie.year}</span>
                <span aria-hidden>·</span>
                <Badge variant="secondary">{movie.genre}</Badge>
              </div>
            </div>
          </div>
          {movie.rating != null && (
            <span
              className="flex shrink-0 items-center gap-1 rounded-md bg-amber-400/10 px-2 py-1 text-sm font-semibold text-amber-700 dark:text-amber-300"
              title="Rating out of 10"
            >
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {movie.rating.toFixed(1)}
            </span>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3">
        {movie.reason && <p className="text-sm leading-relaxed">{movie.reason}</p>}
        {movie.cast && movie.cast.length > 0 && (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Users className="mt-px size-3.5 shrink-0" />
            {movie.cast.join(", ")}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap gap-x-4 gap-y-2 border-t py-3">
        {links.map(({ label, Icon, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <Icon className="size-3.5" />
            {label}
          </a>
        ))}
      </CardFooter>
    </Card>
  )
}
