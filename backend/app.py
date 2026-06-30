"""
Movie recommender API.

Loads the pre-trained SVD model (joblib/pickle dump containing:
  - user_factors:    (n_users, 20) latent vectors per user
  - svd_components:  (20, n_movies) latent vectors per movie
  - movie_map:        movieId -> column index in svd_components
  - movies_list:       [{movieId, title}, ...] full movie catalog

and exposes:
  GET /health
  GET /search?q=<text>&limit=10        -> matching movies (title search)
  GET /featured                        -> a curated set of well-known movies for the homepage
  GET /similar/{movie_id}?n=12         -> movies with the closest latent vector (item-based "more like this")

Run with:  uvicorn app:app --reload --port 8000
"""

from functools import lru_cache
from typing import List, Optional

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

MODEL_PATH = "recommender_model.pkl"

app = FastAPI(title="Movie Recommender API")

# Allow the Next.js dev server (and any frontend) to call this directly if needed.
# In production you'd normally lock this down to your frontend's domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Movie(BaseModel):
    movieId: int
    title: str


class SimilarMovie(Movie):
    score: float


class ModelStore:
    """Holds the loaded model + derived lookup structures, built once at startup."""

    def __init__(self, path: str):
        obj = joblib.load(path)
        self.movie_map: dict[int, int] = obj["movie_map"]  # movieId -> column idx
        self.movies_list: list[dict] = obj["movies_list"]
        self.svd_components: np.ndarray = obj["svd_components"]  # (20, n_movies)
        # user_factors isn't used for item-based recs but is kept in case you
        # later want a "simulate an existing user" feature.
        self.user_factors: np.ndarray = obj["user_factors"]

        self.idx_to_movie_id = {v: k for k, v in self.movie_map.items()}
        self.movie_id_to_title = {m["movieId"]: m["title"] for m in self.movies_list}

        # Only movies present in movie_map have a trained vector and can be
        # searched/recommended from. Pre-filter once.
        self.searchable_ids = list(self.movie_map.keys())

        # Pre-normalize movie vectors (columns) so similarity is a plain dot product.
        norms = np.linalg.norm(self.svd_components, axis=0)
        norms[norms == 0] = 1e-9
        self.normed = self.svd_components / norms

    def title(self, movie_id: int) -> Optional[str]:
        return self.movie_id_to_title.get(movie_id)

    def search(self, query: str, limit: int) -> List[Movie]:
        q = query.lower().strip()
        if not q:
            return []
        matches = []
        for mid in self.searchable_ids:
            t = self.movie_id_to_title.get(mid, "")
            if q in t.lower():
                matches.append((t, mid))
        # Prefer titles that start with the query, then shorter titles, for relevance.
        matches.sort(key=lambda pair: (not pair[0].lower().startswith(q), len(pair[0])))
        return [Movie(movieId=mid, title=t) for t, mid in matches[:limit]]

    def similar(self, movie_id: int, n: int) -> List[SimilarMovie]:
        if movie_id not in self.movie_map:
            raise HTTPException(
                status_code=404,
                detail="This movie has no trained vector (not enough ratings in the original data).",
            )
        col = self.movie_map[movie_id]
        vec = self.normed[:, col]
        sims = self.normed.T @ vec  # cosine similarity to every movie
        top_idx = np.argsort(-sims)[: n + 1]  # +1 since the movie itself will be top match

        results = []
        for idx in top_idx:
            rec_id = self.idx_to_movie_id[idx]
            if rec_id == movie_id:
                continue
            results.append(
                SimilarMovie(movieId=rec_id, title=self.movie_id_to_title.get(rec_id, "Unknown"), score=float(sims[idx]))
            )
            if len(results) >= n:
                break
        return results


@lru_cache(maxsize=1)
def get_store() -> ModelStore:
    return ModelStore(MODEL_PATH)


# A small curated list of well-known titles to seed the homepage with clickable
# suggestions, so a first-time visitor isn't staring at an empty search box.
FEATURED_TITLES = [
    "Toy Story",
    "Inception",
    "Matrix, The",
    "Dark Knight, The",
    "Forrest Gump",
    "Pulp Fiction",
    "Shawshank Redemption, The",
    "Finding Nemo",
    "Interstellar",
    "Spirited Away (Sen",
    "Parasite",
    "La La Land",
]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/search", response_model=List[Movie])
def search(q: str = Query(..., min_length=1), limit: int = Query(10, le=50)):
    return get_store().search(q, limit)


@app.get("/featured", response_model=List[Movie])
def featured():
    store = get_store()
    out = []
    for title in FEATURED_TITLES:
        matches = store.search(title, limit=1)
        if matches:
            out.append(matches[0])
    return out


@app.get("/similar/{movie_id}", response_model=List[SimilarMovie])
def similar(movie_id: int, n: int = Query(12, le=50)):
    return get_store().similar(movie_id, n)

@app.get("/movies",response_model=List[Movie])
def all_movies(limit:int = Query(100,le=500),offset:int = Query(0)):
    store = get_store()
    movies = [
        Movie(movieId=mid, title=store.movie_id_to_title[mid])
        for mid in store.searchable_ids[offset : offset + limit]
    ]
    return movies