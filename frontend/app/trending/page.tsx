"use client";

import Image from "next/image";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { useEffect, useState } from "react";
import type { RecommendedMovie } from "@/lib/types";
import heading from "../../public/image/Mission.jpg";

export default function Trending() {
  const [movies, setMovies] = useState<RecommendedMovie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/featured")
      .then((res) => res.json())
      .then((data) => setMovies(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navigation />
      <main className="bg-black text-white">
        {/* Hero banner */}
        <section className="relative flex min-h-[50vh] items-center justify-center overflow-hidden">
          <Image
            src={heading}
            alt="Background"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/60" />
          <h1 className="relative z-10 text-5xl font-bold md:text-6xl">
            Movie<span className="text-purple-400">Finder</span>
          </h1>
        </section>

        {/* Ranking list */}
        <section className="mx-auto max-w-3xl px-6 py-20">
          <h2 className="mb-10 text-3xl font-bold">Top Movies This Week</h2>

          {loading && (
            <p className="text-center text-gray-500 py-20">Loading movies…</p>
          )}

          {!loading && (
            <div className="flex flex-col gap-4">
              {movies.map((movie, index) => (
                <Link
                  key={movie.movieId}
                  href={movie.tmdbId ? `/movie/${movie.tmdbId}` : "#"}
                  className="group flex items-center gap-0 overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:bg-white/10"
                >
                  {/* Number — outside, to the left */}
                  <div className="w-16 flex-shrink-0 flex items-center justify-center">
                    <span className="text-4xl font-bold text-white group-hover:text-white/60 transition">
                      {index + 1}
                    </span>
                  </div>

                  {/* Poster */}
                  <div className="w-20 h-28 flex-shrink-0 overflow-hidden rounded-lg">
                    {movie.posterUrl ? (
                      <Image
                        src={movie.posterUrl}
                        alt={movie.title}
                        width={80}
                        height={112}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-white/10 flex items-center justify-center text-xs text-white/40">
                        No poster
                      </div>
                    )}
                  </div>

                  {/* Title + genre */}
                  <div className="flex flex-col gap-1 px-5 flex-1">
                    <h3 className="font-semibold text-white text-base line-clamp-1">
                      {movie.title}
                    </h3>
                    {movie.genre && (
                      <span className="text-xs uppercase tracking-wide text-purple-400">
                        {movie.genre}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
