/**
 * Small wrapper around the TMDB API used to enrich movies coming back from
 * the recommender (which only knows movieId + title) with a poster image
 * and a genre ("type"). TMDB is matched by title text since the model
 * doesn't carry a tmdbId — so this is best-effort, not a guaranteed match.
 */

const TMDB_BASE = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w342";
const BACKDROP_BASE = "https://image.tmdb.org/t/p/w1280";

export type Enrichment = {
  tmdbId: number | null;
  posterUrl: string | null;
  genre: string | null;
};

let genreMapPromise: Promise<Map<number, string>> | null = null;

function apiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error("TMDB_API_KEY is not set. Add it to .env.local — see README.md.");
  }
  return key;
}

/**
 * MovieLens stores articles at the end, e.g. "Matrix, The" or "Notebook, A".
 * TMDB search works better with the natural title, so move the article back
 * to the front before searching.
 */
function normalizeTitleForSearch(title: string): string {
  const match = title.match(/^(.*),\s+(The|A|An)$/i);
  if (match) {
    const [, rest, article] = match;
    return `${article} ${rest}`;
  }
  return title;
}

async function getGenreMap(): Promise<Map<number, string>> {
  if (!genreMapPromise) {
    genreMapPromise = fetch(`${TMDB_BASE}/genre/movie/list?api_key=${apiKey()}&language=en-US`)
      .then((res) => {
        if (!res.ok) throw new Error(`TMDB genre list failed: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const map = new Map<number, string>();
        for (const g of data.genres ?? []) map.set(g.id, g.name);
        return map;
      })
      .catch((err) => {
        genreMapPromise = null; // allow retry on next call
        throw err;
      });
  }
  return genreMapPromise;
}

export async function enrichMovie(title: string): Promise<Enrichment> {
  try {
    const query = encodeURIComponent(normalizeTitleForSearch(title));
    const [searchRes, genreMap] = await Promise.all([
      fetch(`${TMDB_BASE}/search/movie?api_key=${apiKey()}&query=${query}`),
      getGenreMap(),
    ]);

    if (!searchRes.ok) return { tmdbId:null, posterUrl: null, genre: null };
    const data = await searchRes.json();
    const top = data.results?.[0];
    if (!top) return { tmdbId:null, posterUrl: null, genre: null };

    const posterUrl = top.poster_path ? `${IMAGE_BASE}${top.poster_path}` : null;
    const genreNames = (top.genre_ids ?? [])
      .slice(0, 2)
      .map((id: number) => genreMap.get(id))
      .filter(Boolean);

    return { tmdbId: top.id ?? null,posterUrl, genre: genreNames.length ? genreNames.join(", ") : null };
  } catch {
    // A single TMDB miss shouldn't break the whole recommendation list.
    return { tmdbId: null, posterUrl: null, genre: null };
  }
}

export type MovieDetails = {
  tmdbId: number;
  title: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  genres: string[];
  releaseYear: string | null;
  runtime: number | null;       // ← new
  rating: number | null;        // ← new
  tagline: string | null;       // ← new
  director: string | null;      // ← new
  images: string[];             // ← new (gallery stills)
  trailerUrl: string | null;
};
/**
 * Fetches everything the detail page needs in one request: overview,
 * genres, backdrop image, and (via append_to_response) the trailer video.
 */

export async function getMovieDetails(tmdbId: number): Promise<MovieDetails | null> {
  try {
    const res = await fetch(
      `${TMDB_BASE}/movie/${tmdbId}?api_key=${apiKey()}&append_to_response=videos,credits,images&language=en-US&include_image_language=en,null`
    );
    if (!res.ok) return null;
    const data = await res.json();

    const videos = data.videos?.results ?? [];
    const trailer =
      videos.find((v: { site: string; type: string }) => v.site === "YouTube" && v.type === "Trailer") ??
      videos.find((v: { site: string }) => v.site === "YouTube");

    const director = (data.credits?.crew ?? []).find(
      (c: { job: string }) => c.job === "Director"
    )?.name ?? null;

    const images = (data.images?.backdrops ?? [])
      .slice(0, 9)
      .map((img: { file_path: string }) => `https://image.tmdb.org/t/p/w500${img.file_path}`);

    return {
      tmdbId: data.id,
      title: data.title,
      overview: data.overview ?? "",
      posterUrl: data.poster_path ? `${IMAGE_BASE}${data.poster_path}` : null,
      backdropUrl: data.backdrop_path ? `${BACKDROP_BASE}${data.backdrop_path}` : null,
      genres: (data.genres ?? []).map((g: { name: string }) => g.name),
      releaseYear: data.release_date ? data.release_date.slice(0, 4) : null,
      runtime: data.runtime ?? null,
      rating: data.vote_average ? Math.round(data.vote_average * 10) / 10 : null,
      tagline: data.tagline ?? null,
      director,
      images,
      trailerUrl: trailer ? `https://www.youtube.com/embed/${trailer.key}` : null,
    };
  } catch {
    return null;
  }
}
