import Image from "next/image";
import { notFound } from "next/navigation";
import { BackButton } from "@/components/BackButton";
import { getMovieDetails } from "@/lib/tmdb";
import { getDominantColor } from "@/lib/colors";
import { RatingRing } from "@/lib/RatingRing";

export default async function MovieDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const tmdbId = Number(params.id);

  if (Number.isNaN(tmdbId)) {
    notFound();
  }

  const movie = await getMovieDetails(tmdbId);

  if (!movie) {
    notFound();
  }

  const raw = movie.posterUrl
    ? await getDominantColor(movie.posterUrl)
    : { r: 20, g: 14, b: 31 };

  const dark = {
    r: Math.floor(raw.r * 0.55),
    g: Math.floor(raw.g * 0.55),
    b: Math.floor(raw.b * 0.55),
  };

  const mid = {
    r: Math.floor(raw.r * 0.35),
    g: Math.floor(raw.g * 0.35),
    b: Math.floor(raw.b * 0.35),
  };

  const colorDark = `rgb(${dark.r}, ${dark.g}, ${dark.b})`;
  const colorMid = `rgb(${mid.r}, ${mid.g}, ${mid.b})`;
  const colorRaw = `rgb(${raw.r}, ${raw.g}, ${raw.b})`;

  const runtime = movie.runtime
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : null;

  return (
    <main
      className="min-h-screen text-white"
      style={{
        background: `
          radial-gradient(
            circle at top center,
            ${colorRaw}40 0%,
            ${colorMid} 35%,
            ${colorDark} 70%,
            rgb(8,8,8) 100%
          )
        `,
      }}
    >
      {/* BACK BUTTON */}
      <BackButton />

      {/* HERO */}
      <section className="relative min-h-[750px] flex items-end overflow-hidden">
        {/* BACKDROP */}
        <div className="absolute inset-0 -z-10">
          {movie.backdropUrl && (
            <Image
              src={movie.backdropUrl}
              alt={movie.title}
              fill
              priority
              className="object-cover object-top"
            />
          )}

          {/* Dark cinematic overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: `
                linear-gradient(
                  to bottom,
                  rgba(0,0,0,0.15),
                  rgba(0,0,0,0.45),
                  rgba(0,0,0,0.75),
                  ${colorDark}
                )
              `,
            }}
          />

          {/* Side vignette */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/30" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-16 sm:flex-row sm:items-end sm:gap-12">
          {/* POSTER */}
          {movie.posterUrl && (
            <div
              className="
                hidden
                sm:block
                w-56
                flex-shrink-0
                overflow-hidden
                rounded-2xl
                border
                border-white/10
                shadow-[0_25px_60px_rgba(0,0,0,0.65)]
              "
            >
              <Image
                src={movie.posterUrl}
                alt={movie.title}
                width={224}
                height={336}
                className="w-full object-cover"
              />
            </div>
          )}

          {/* INFO */}
          <div className="flex flex-1 flex-col gap-5">
            <h1 className="font-display text-5xl font-bold leading-tight text-white drop-shadow-2xl sm:text-7xl">
              {movie.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm text-white/70">
              {movie.releaseYear && <span>{movie.releaseYear}</span>}

              {runtime && (
                <>
                  <span>•</span>
                  <span>{runtime}</span>
                </>
              )}

              <span>•</span>
              <span>English</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <span
                  key={genre}
                  className="
                    rounded-full
                    border
                    border-white/20
                    bg-white/10
                    px-4
                    py-1.5
                    text-xs
                    uppercase
                    tracking-wider
                    backdrop-blur-md
                  "
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>

          {/* RATING */}
          {movie.rating && (
            <div className="flex-shrink-0">
              <RatingRing rating={movie.rating} size={90} />
            </div>
          )}
        </div>
      </section>

      {/* DETAILS */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
          <div>
            {movie.director && (
              <p className="mb-5 text-sm text-white/60">
                Directed by{" "}
                <span className="font-semibold text-white">
                  {movie.director}
                </span>
              </p>
            )}

            <p className="max-w-3xl text-base leading-8 text-white/85">
              {movie.overview || "No description available."}
            </p>
          </div>

          {movie.trailerUrl && (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/30 backdrop-blur-md">
              <div className="aspect-video">
                <iframe
                  src={movie.trailerUrl}
                  title={`${movie.title} trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* GALLERY */}
      {movie.images.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <h2 className="mb-8 text-center text-xs uppercase tracking-[0.4em] text-white/50">
            Gallery
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {movie.images.map((src, index) => (
              <div
                key={index}
                className="
                  group
                  relative
                  aspect-video
                  overflow-hidden
                  rounded-xl
                  border
                  border-white/10
                "
              >
                <Image
                  src={src}
                  alt={`${movie.title} image ${index + 1}`}
                  fill
                  className="
                    object-cover
                    transition-transform
                    duration-500
                    group-hover:scale-110
                  "
                />

                <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20" />
              </div>
            ))}
          </div>
          {movie.tagline && (
            <p className="text-lg italic text-white/70 text-center text-2xl mt-20">
              "{movie.tagline}"
            </p>
          )}
        </section>
      )}
    </main>
  );
}
