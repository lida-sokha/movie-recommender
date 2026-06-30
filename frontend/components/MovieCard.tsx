"use client";

import Image from "next/image";
import Link from "next/link";
import type { RecommendedMovie } from "@/lib/types";

type Props = {
  movie: RecommendedMovie;
  onSelect: (movie: RecommendedMovie) => void;
  showMatch?: boolean;
};

export default function MovieCard({
  movie,
  onSelect,
  showMatch = true,
}: Props) {
  const matchPct = Math.round(movie.score * 100);
  const hasDetails = movie.tmdbId !== null;
  return (
    <Link
      href={hasDetails ? `/movie/${movie.tmdbId}` : "#"}
      className="group relative flex flex-col overflow-hidden roudded-sm border border-marquee  bg-bg-panel text-left transition-transform duration-200 hover:-translate-y-1 hover:border-marquee focus:outline-none focus-visible:ring-2 focus-visible:ring-marquee"
    >
      <div className="relative aspect-[2/3] w-full bg-bg-panel-raised">
        {movie.posterUrl ? (
          <Image
            src={movie.posterUrl}
            alt={movie.title}
            fill
            sizes="(max-width: 640px) 45vw, 200px"
            className="object-cover transition-opacity duration-200 group-hover:opacity-90"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-3 text-center">
            <span className="text-xs text-muted">No poster</span>
          </div>
        )}
        {showMatch && (
          <span className="absolute right-2 top-2 rounded-sm bg-bg-deep/85 px-1.5 py-0.5 font-mono text-[11px] tracking-wide text-marquee-bright">
            {matchPct}% match
          </span>
        )}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSelect(movie);
          }}
          className="absolute left-2 top-2 rounded-sm bg-marquee px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-white opacity-0 transition-opacity group-hover:opacity-100"
        >
          Similar
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="font-display text-base leading-tight text-cream line-clamp-2">
          {movie.title}
        </h3>
        {movie.genre && (
          <span className="text-[11px] uppercase tracking-wide text-marquee">
            {movie.genre}
          </span>
        )}
      </div>
    </Link>
  );
}
