export type Movie = {
  movieId: number;
  title: string;
};

export type RecommendedMovie = Movie & {
   tmdbId: number | null;
  score: number;
  posterUrl: string | null;
  genre: string | null;
};
