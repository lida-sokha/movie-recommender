import { NextRequest, NextResponse } from "next/server";
import type { Movie } from "@/lib/types";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8000";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  if (!q.trim()) {
    return NextResponse.json([] as Movie[]);
  }

  const res = await fetch(`${BACKEND_URL}/search?q=${encodeURIComponent(q)}&limit=10`);
  if (!res.ok) {
    return NextResponse.json({ error: "Recommender backend is unreachable." }, { status: 502 });
  }
  const movies: Movie[] = await res.json();
  return NextResponse.json(movies);
}
