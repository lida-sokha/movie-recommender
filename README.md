# Movie Recommender

A movie recommendation site built around your pre-trained SVD model. Pick a
movie you like, and it finds the closest matches using the model's learned
movie vectors, then shows them as cards with poster, title, and genre.

## How it works

Your `recommender_model.pkl` is a matrix-factorization (SVD) model trained on
user ratings. It only contains `movieId` + `title` for each movie — no
posters or genres — so the architecture has two parts:

```
Next.js frontend  --search/recommend-->  FastAPI backend (loads your model)
       |
       +--poster + genre lookup-->  TMDB API
```

- **backend/** — a small FastAPI service that loads the pickle once at
  startup and exposes `/search`, `/featured`, and `/similar/{movieId}`.
  This has to be Python because the model is a numpy/joblib object —
  Next.js can't load it directly.
- **frontend/** — the Next.js (App Router) site. Its API routes call the
  FastAPI backend for recommendations, then enrich each result with a
  poster and genre from TMDB (matched by title, since the model has no
  TMDB id).

The recommendation logic is **item-based**: given a movie, it compares that
movie's latent vector (from `svd_components`) against every other movie's
vector with cosine similarity, and returns the closest ones. This works for
any visitor, no login or rating history needed.

One honest caveat: similarity quality depends on how many ratings a movie
had in the original training data. Popular titles (Inception, Toy Story)
return very clean, sensible matches. Obscure or rarely-rated movies can
return noisy, unrelated results — that's inherent to collaborative
filtering, not a bug you need to fix.

## 1. Get a free TMDB API key

Posters and genres come from [TMDB](https://www.themoviedb.org/), which is
free for this kind of use:

1. Create an account at https://www.themoviedb.org/signup
2. Go to **Settings → API → Create** and request a **Developer** key
   (choose "personal/non-commercial" use; for "Application URL" you can
   put `http://localhost` since you don't have a deployed site yet)
3. Copy the **API Key (v3 auth)** — a 32-character string, not the longer
   "Read Access Token"

## 2. Run the backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate   # optional but recommended
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

Check it worked: open http://localhost:8000/health — you should see
`{"status":"ok"}`. The model takes ~1-2 seconds to load on startup.

## 3. Run the frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
# edit .env.local and paste your TMDB key into TMDB_API_KEY
npm run dev
```

Open http://localhost:3000 — you'll see a homepage with a curated set of
well-known movies, plus a search box. Type a movie title, pick it from the
dropdown, and you'll get a grid of similar movies with posters, titles, and
genres.

## Project structure

```
backend/
  app.py              FastAPI app: model loading + search/similar endpoints
  requirements.txt
  recommender_model.pkl

frontend/
  app/
    page.tsx           Main page (search + results grid)
    api/search/route.ts      proxies title search to the backend
    api/recommend/route.ts   proxies similarity + enriches with TMDB
    api/featured/route.ts    homepage's curated suggestions, enriched
    layout.tsx, globals.css  fonts, theme, the filmstrip motif
  components/
    SearchBar.tsx        debounced autocomplete input
    MovieCard.tsx         poster + title + genre + match % card
  lib/
    tmdb.ts             TMDB title search, genre lookup/cache
    types.ts
  .env.local.example
```

## Next steps you might want

- **Deploy it**: the backend can go on Render/Railway/Fly.io (anything that
  runs a long-lived Python process — the model needs to stay in memory);
  the frontend deploys easily to Vercel. Set `BACKEND_URL` on the frontend
  to your deployed backend's URL.
- **"Simulate a user" mode**: `user_factors` in the model isn't used yet —
  it would let you add a second mode where picking a user index shows what
  that specific trained user would be predicted to rate highly, rather than
  "movies similar to this one."
- **Better TMDB matching**: right now movies are matched to TMDB by title
  text only, so a few might pull the wrong poster (e.g. a remake or stage
  adaptation with the same name). If you can get a `links.csv` style
  mapping of `movieId -> tmdbId` from wherever your model's training data
  came from, swapping that in for the title search would make every match
  exact.
