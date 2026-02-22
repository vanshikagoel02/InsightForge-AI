"""
ML Results Store — InsightForge AI
Keeps the most recently trained ML result in memory so the
report engine can include it without requiring re-training.
"""

from __future__ import annotations

from typing import Any

# ── Global store ──────────────────────────────────────────────────────────────
# Stores the latest ML result keyed by dataset_id.
_latest: dict[str, Any] = {}


def save(dataset_id: str, result: dict[str, Any]) -> None:
    """Persist the ML result for a given dataset_id (overwrites previous)."""
    _latest["dataset_id"] = dataset_id
    _latest["result"]     = result


def get(dataset_id: str) -> dict[str, Any] | None:
    """Return the stored ML result if it matches the current dataset_id."""
    if _latest.get("dataset_id") == dataset_id:
        return _latest.get("result")
    return None


def get_any() -> dict[str, Any] | None:
    """Return whatever ML result is stored (ignoring dataset_id)."""
    return _latest.get("result")


def clear() -> None:
    _latest.clear()
