import { NextRequest, NextResponse } from "next/server";
import { enrichMovie } from "@/lib/tmdb";
import type { RecommendedMovie } from "@/lib/types";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8000";

export async function GET(req: NextRequest) {
  const movieId = req.nextUrl.searchParams.get("movieId");
  if (!movieId) {
    return NextResponse.json({ error: "movieId is required" }, { status: 400 });
  }

  const res = await fetch(`${BACKEND_URL}/similar/${movieId}?n=12`);
  if (res.status === 404) {
    return NextResponse.json(
      { error: "This movie didn't have enough ratings in the training data to generate recommendations." },
      { status: 404 }
    );
  }
  if (!res.ok) {
    return NextResponse.json({ error: "Recommender backend is unreachable." }, { status: 502 });
  }

  const similar: { movieId: number; title: string; score: number }[] = await res.json();

 const enriched: RecommendedMovie[] = await Promise.all(
  similar.map(async (m) => {
    const { tmdbId, posterUrl, genre } = await enrichMovie(m.title); // ← add tmdbId here
    return { ...m, tmdbId, posterUrl, genre };                        // ← and here
  })
);

  return NextResponse.json(enriched);
}
