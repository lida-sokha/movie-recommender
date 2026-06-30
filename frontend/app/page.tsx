"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import SearchBar from "@/components/SearchBar";
import MovieCard from "@/components/MovieCard";
import type { Movie, RecommendedMovie } from "@/lib/types";
import fugi from "../public/image/fugi.jpg";
import { Navigation, BottomTabBar } from "../components/Navigation";

export default function Home() {
  const [page, setPage] = useState(0);
  const [allMovies, setAllMovies] = useState<RecommendedMovie[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const PAGE_SIZE = 20;

  const [selected, setSelected] = useState<Movie | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendedMovie[]>(
    [],
  );
  const [recLoading, setRecLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/movies?limit=${PAGE_SIZE}&offset=0`)
      .then((res) => res.json())
      .then((data) => setAllMovies(Array.isArray(data) ? data : []))
      .finally(() => setFeaturedLoading(false));
  }, []);

  async function loadMore() {
    setLoadingMore(true);
    const nextOffset = (page + 1) * PAGE_SIZE;
    const res = await fetch(
      `/api/movies?limit=${PAGE_SIZE}&offset=${nextOffset}`,
    );
    const data = await res.json();
    if (Array.isArray(data)) {
      setAllMovies((prev) => [...prev, ...data]);
      setPage((p) => p + 1);
    }
    setLoadingMore(false);
  }

  async function handlePick(movie: Movie) {
    setSelected(movie);
    setRecLoading(true);
    setError(null);
    setRecommendations([]);
    try {
      const res = await fetch(`/api/recommend?movieId=${movie.movieId}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
      } else {
        setRecommendations(data);
      }
    } catch {
      setError("Couldn't reach the recommender. Is the backend running?");
    } finally {
      setRecLoading(false);
    }
  }

  return (
    <>
      <Navigation />
      <main className="min-h-screen">
        <header className="relative flex flex-col items-center justify-center gap-6 px-6 py-20 text-center min-h-[480px]">
          <Image
            src={fugi}
            alt="Hero background"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/30" />
          <div className="relative z-10 mt-[200px] flex flex-col items-center gap-6">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-white">
              Now showing
            </span>
            <h1 className="max-w-2xl font-display text-3xl leading-tight text-cream sm:text-5xl">
              What should you watch next?
            </h1>
            <p className="max-w-md text-sm text-cream/80">
              Tell us a movie you liked. We&apos;ll find the ones closest to it.
            </p>
            <SearchBar onPick={handlePick} />
          </div>
        </header>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          {selected && (
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-xl text-cream sm:text-2xl mt-10">
                Because you liked{" "}
                <span className="text-marquee-bright">{selected.title}</span>
                <span className="block text-sm mt-2">you might also like</span>
              </h2>
              <button
                onClick={() => {
                  setSelected(null);
                  setRecommendations([]);
                  setError(null);
                }}
                className="font-mono text-xs uppercase tracking-wide text-muted hover:text-marquee mt-10"
              >
                Clear
              </button>
            </div>
          )}

          {!selected && (
            <h2 className="mb-6 font-display text-xl text-cream sm:text-2xl mt-10">
              Tonight&apos;s lineup
            </h2>
          )}

          <div className="bg-bg-panel/40 px-3 py-6 sm:px-6">
            {error && (
              <p className="py-8 text-center text-sm text-velvet">{error}</p>
            )}

            {!error && (selected ? recLoading : featuredLoading) && (
              <p className="py-8 text-center font-mono text-sm text-muted">
                Loading reel…
              </p>
            )}

            {!error && !(selected ? recLoading : featuredLoading) && (
              <>
                {/* ✅ actually render the movie cards */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {(selected ? recommendations : allMovies).map((movie) => (
                    <MovieCard
                      key={movie.movieId}
                      movie={movie}
                      onSelect={(m) => handlePick(m)}
                      showMatch={Boolean(selected)}
                    />
                  ))}
                </div>

                {/* ✅ load more below the grid, not inside it */}
                {!selected && (
                  <div className="flex justify-center pt-8">
                    <button
                      onClick={loadMore}
                      disabled={loadingMore}
                      className="px-6 py-2 rounded-full border border-marquee/50 text-sm text-marquee-bright hover:bg-marquee/10 transition disabled:opacity-50"
                    >
                      {loadingMore ? "Loading…" : "Load more"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      <BottomTabBar />
    </>
  );
}
