"use client";

import { useEffect, useRef, useState } from "react";
import type { Movie } from "@/lib/types";

type Props = {
  onPick: (movie: Movie) => void;
};

export default function SearchBar({ onPick }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Movie[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function pick(movie: Movie) {
    setQuery(movie.title);
    setOpen(false);
    onPick(movie);
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <div className="marquee-focus rounded-sm border-2 border-[#B98EF0] bg-bg-panel px-4 py-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="What did you just watch?"
          className="w-full bg-transparent font-display text-lg  tracking-wide text-marquee-bright placeholder:text-muted focus:outline-none"
        />
      </div>

      {open && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-sm border border-[#B98EF0] bg-bg-panel shadow-xl">
          {loading && (
            <p className="px-4 py-3 text-sm text-muted">Searching…</p>
          )}
          {!loading && results.length === 0 && (
            <p className="px-4 py-3 text-sm text-muted">
              No matches yet keep typing.
            </p>
          )}
          {!loading &&
            results.map((m) => (
              <button
                key={m.movieId}
                onClick={() => pick(m)}
                className="block w-full px-4 py-2.5 text-left text-sm text-cream hover:bg-bg-panel-raised"
              >
                {m.title}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
