# 🎬 Movie Recommender

A movie recommendation website powered by a machine learning model. Search for a movie you like, and it instantly finds similar ones — complete with posters, genres, and trailers.

---

## How it works

```
You type a movie → backend finds similar movies → TMDB adds posters & genres → you see the results
```

The project has two parts running at the same time:

- **Backend** (Python) — loads the recommendation model and finds similar movies
- **Frontend** (Next.js) — the website you see in the browser

---

## Before you start

You need these installed on your computer:

- [Python 3.10+](https://www.python.org/downloads/)
- [Node.js 18+](https://nodejs.org/)
- A free TMDB API key (for movie posters and genres)

---

## Step 1 — Get a free TMDB API key

TMDB is a free movie database that provides posters and genres.

1. Sign up at [themoviedb.org/signup](https://www.themoviedb.org/signup)
2. Go to **Settings → API → Create**
3. Choose **Developer** (personal/non-commercial)
4. Fill in the form — for "Application URL" just put `http://localhost`
5. Copy the **API Key (v3 auth)** — it looks like `a1b2c3d4e5f6...` (32 characters)

---

## Step 2 — Start the backend

Open a terminal and run:

```powershell
cd movie-recommender\backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app:app --reload --port 8000
```

> **On Mac/Linux?** Use `source venv/bin/activate` instead of the `Activate.ps1` line.

✅ It's working when you see:

```
Application startup complete.
Uvicorn running on http://127.0.0.1:8000
```

You can also open http://localhost:8000/health in your browser — it should show `{"status":"ok"}`.

⚠️ **Keep this terminal open** — closing it stops the backend.

---

## Step 3 — Start the frontend

Open a **second terminal** and run:

```powershell
cd movie-recommender\frontend
npm install
```

Then create your environment file:

```powershell
copy .env.local.example .env.local
```

Open `.env.local` in any text editor and paste your TMDB key:

```
TMDB_API_KEY=paste_your_key_here
BACKEND_URL=http://localhost:8000
```

Then start the site:

```powershell
npm run dev
```

✅ It's working when you see:

```
Ready in ...ms
Local: http://localhost:3000
```

Open http://localhost:3000 in your browser.

⚠️ **Keep this terminal open too** — you now have two terminals running.

---

## Using the site

| Feature                    | How to use it                                                  |
| -------------------------- | -------------------------------------------------------------- |
| **Find similar movies**    | Type a movie in the search box → pick it → see recommendations |
| **Browse all movies**      | Scroll the homepage grid, click "Load more" for more           |
| **View details & trailer** | Click any movie card                                           |
| **Trending page**          | Click "Trending" in the navigation                             |
| **Go back**                | Click the back button on any page                              |

---

## Project structure

```
movie-recommender/
├── backend/
│   ├── app.py                  # The API server
│   ├── requirements.txt        # Python packages needed
│   └── recommender_model.pkl   # Your trained ML model
│
└── frontend/
    ├── app/
    │   ├── page.tsx            # Homepage
    │   ├── movie/[id]/         # Movie detail page (trailer + overview)
    │   └── api/                # API routes (connect backend to frontend)
    ├── components/
    │   ├── MovieCard.tsx       # The movie poster card
    │   ├── SearchBar.tsx       # The search input with autocomplete
    │   └── Navigation.tsx      # Top nav and bottom tab bar
    ├── lib/
    │   ├── tmdb.ts             # Fetches posters and genres from TMDB
    │   └── types.ts            # TypeScript types
    └── .env.local              # Your API keys (never commit this)
```

---

## Troubleshooting

**"Couldn't reach the recommender"**
→ The backend isn't running. Go to your first terminal and start it again.

**Movies show "No poster found"**
→ Your TMDB API key might be wrong or missing. Check `.env.local`.

**`source` is not recognized** (Windows)
→ Use `.\venv\Scripts\Activate.ps1` instead.

**Page shows a blank grid**
→ Both the backend and frontend need to be running at the same time.

---

## Stopping the servers

Press `Ctrl + C` in each terminal to stop the backend and frontend.
