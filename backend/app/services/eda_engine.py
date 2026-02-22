"""
EDA Engine — InsightForge AI
Analyzes a dataset and returns a structured JSON-safe summary + visualization data.
"""

from __future__ import annotations

import os
import math
from typing import Any

import numpy as np
import pandas as pd


# ── Numpy / Pandas type safety ────────────────────────────────────────────────

def _safe(value: Any) -> Any:
    """Recursively convert numpy / pandas scalars to native Python types."""
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating,)):
        v = float(value)
        return None if math.isnan(v) or math.isinf(v) else round(v, 4)
    if isinstance(value, (np.bool_,)):
        return bool(value)
    if isinstance(value, (np.ndarray,)):
        return [_safe(i) for i in value.tolist()]
    if isinstance(value, dict):
        return {k: _safe(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_safe(i) for i in value]
    if isinstance(value, float):
        return None if math.isnan(value) or math.isinf(value) else round(value, 4)
    return value


# ── Column type detection ─────────────────────────────────────────────────────

def _detect_column_types(df: pd.DataFrame) -> dict[str, list[str]]:
    numeric: list[str] = []
    categorical: list[str] = []
    datetime: list[str] = []

    for col in df.columns:
        dtype = df[col].dtype
        if pd.api.types.is_datetime64_any_dtype(dtype):
            datetime.append(col)
        elif pd.api.types.is_numeric_dtype(dtype):
            numeric.append(col)
        else:
            # Try to infer datetime from object columns
            try:
                parsed = pd.to_datetime(df[col], infer_datetime_format=True, errors="raise")
                if parsed.notna().sum() > 0:
                    datetime.append(col)
                    continue
            except Exception:
                pass
            categorical.append(col)

    return {"numeric": numeric, "categorical": categorical, "datetime": datetime}


# ── Missing value analysis ────────────────────────────────────────────────────

def _missing_analysis(df: pd.DataFrame) -> dict:
    total = int(df.isnull().sum().sum())
    total_cells = df.shape[0] * df.shape[1]

    per_column: dict[str, float] = {}
    for col in df.columns:
        missing = int(df[col].isnull().sum())
        if missing > 0:
            per_column[col] = _safe(round((missing / len(df)) * 100, 2))

    return {
        "total_missing": total,
        "missing_percentage": _safe(round((total / total_cells) * 100, 2)) if total_cells else 0,
        "per_column": per_column,
    }


# ── Numeric summary ───────────────────────────────────────────────────────────

def _numeric_summary(df: pd.DataFrame, numeric_cols: list[str]) -> dict:
    summary: dict[str, dict] = {}
    for col in numeric_cols:
        s = df[col].dropna()
        summary[col] = {
            "mean":   _safe(s.mean()),
            "median": _safe(s.median()),
            "std":    _safe(s.std()),
            "min":    _safe(s.min()),
            "max":    _safe(s.max()),
            "count":  int(s.count()),
        }
    return summary


# ── Categorical summary ───────────────────────────────────────────────────────

def _categorical_summary(df: pd.DataFrame, categorical_cols: list[str]) -> dict:
    summary: dict[str, dict] = {}
    for col in categorical_cols:
        s = df[col].dropna()
        vc = s.value_counts()
        top5 = {str(k): int(v) for k, v in vc.head(5).items()}
        summary[col] = {
            "unique_count": int(s.nunique()),
            "top_5_values": top5,
        }
    return summary


# ── Visualization data ────────────────────────────────────────────────────────

MAX_DIST_ROWS = 5000   # performance cap for distribution arrays
MAX_CAT_BINS  = 15     # top N categories for bar charts


def _correlation_matrix(df: pd.DataFrame, numeric_cols: list[str]) -> dict:
    """Return a nested dict {col: {col: rounded_r}} for numeric columns only."""
    if len(numeric_cols) < 2:
        return {}
    corr = df[numeric_cols].corr(numeric_only=True)
    result: dict[str, dict[str, float | None]] = {}
    for col in corr.columns:
        result[col] = {}
        for row in corr.index:
            val = corr.loc[row, col]
            result[col][row] = None if math.isnan(val) else round(float(val), 3)
    return result


def _numeric_distributions(df: pd.DataFrame, numeric_cols: list[str]) -> dict:
    """Return {col: [values]} list for histogram rendering (max 5000 rows)."""
    dist: dict[str, list] = {}
    sample = df if len(df) <= MAX_DIST_ROWS else df.sample(MAX_DIST_ROWS, random_state=42)
    for col in numeric_cols:
        values = sample[col].dropna().tolist()
        dist[col] = [_safe(v) for v in values]
    return dist


def _categorical_distributions(df: pd.DataFrame, categorical_cols: list[str]) -> dict:
    """Return {col: {category: count}} for bar chart rendering (top 15)."""
    cat_dist: dict[str, dict[str, int]] = {}
    for col in categorical_cols:
        vc = df[col].dropna().value_counts().head(MAX_CAT_BINS)
        cat_dist[col] = {str(k): int(v) for k, v in vc.items()}
    return cat_dist


def _visualization_data(df: pd.DataFrame, col_types: dict) -> dict:
    numeric_cols     = col_types["numeric"]
    categorical_cols = col_types["categorical"]
    return {
        "correlation_matrix":        _correlation_matrix(df, numeric_cols),
        "numeric_distributions":     _numeric_distributions(df, numeric_cols),
        "categorical_distributions": _categorical_distributions(df, categorical_cols),
    }


# ── Public API ────────────────────────────────────────────────────────────────

def analyze_dataset(file_path: str) -> dict:
    """
    Load a CSV or XLSX file and return a structured EDA summary + visualization data.

    Raises:
        ValueError: For empty datasets or unreadable files.
    """
    ext = os.path.splitext(file_path)[1].lower()

    # Load
    try:
        if ext == ".csv":
            df = pd.read_csv(file_path)
        elif ext in (".xlsx", ".xls"):
            df = pd.read_excel(file_path)
        else:
            raise ValueError(f"Unsupported file extension: {ext}")
    except (pd.errors.EmptyDataError, pd.errors.ParserError) as exc:
        raise ValueError(f"Could not parse file: {exc}") from exc

    # Guard: empty dataset
    if df.empty or df.shape[0] == 0:
        raise ValueError("The uploaded dataset is empty (no rows found).")
    if df.shape[1] == 0:
        raise ValueError("The uploaded dataset has no columns.")

    # File size
    file_size_mb = _safe(round(os.path.getsize(file_path) / (1024 * 1024), 3))

    # Column types
    col_types = _detect_column_types(df)

    return {
        "dataset_overview": {
            "rows":         int(df.shape[0]),
            "columns":      int(df.shape[1]),
            "column_names": list(df.columns),
            "file_size_mb": file_size_mb,
        },
        "column_types":        col_types,
        "missing_values":      _missing_analysis(df),
        "numeric_summary":     _numeric_summary(df, col_types["numeric"]),
        "categorical_summary": _categorical_summary(df, col_types["categorical"]),
        "visualization_data":  _visualization_data(df, col_types),
    }
