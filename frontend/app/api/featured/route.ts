import { NextResponse } from "next/server";
import { enrichMovie } from "@/lib/tmdb";
import type { Movie, RecommendedMovie } from "@/lib/types";

const BACKEND_URL = process.env.BACKEND_URL;

export async function GET() {
  const res = await fetch(`${BACKEND_URL}/featured`);
  if (!res.ok) {
    return NextResponse.json({ error: "Recommender backend is unreachable." }, { status: 502 });
  }
  const movies: Movie[] = await res.json();

  const enriched: RecommendedMovie[] = await Promise.all(
    movies.map(async (m) => {
      const { tmdbId, posterUrl, genre } = await enrichMovie(m.title);
      return { ...m, score: 1, tmdbId, posterUrl, genre };
    })
  );

  return NextResponse.json(enriched);
}
