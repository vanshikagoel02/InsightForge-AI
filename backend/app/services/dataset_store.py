"""
Dataset Store — InsightForge AI
Lightweight in-memory store that keeps uploaded DataFrames alive
between the /api/upload and /api/train-model requests.
Keyed by a UUID returned to the frontend in the upload response.
"""

from __future__ import annotations

import uuid
import pandas as pd

# ── In-memory store ───────────────────────────────────────────────────────────
_store: dict[str, pd.DataFrame] = {}


def save(df: pd.DataFrame) -> str:
    """Persist a DataFrame in memory and return its unique dataset_id."""
    dataset_id = str(uuid.uuid4())
    _store[dataset_id] = df.copy()
    return dataset_id


def get(dataset_id: str) -> pd.DataFrame | None:
    """Retrieve a DataFrame by ID, or None if not found / expired."""
    return _store.get(dataset_id)


def remove(dataset_id: str) -> None:
    """Evict a dataset (e.g. after training is complete)."""
    _store.pop(dataset_id, None)


def list_ids() -> list[str]:
    """Return all active dataset IDs (useful for debugging)."""
    return list(_store.keys())
