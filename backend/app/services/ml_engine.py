"""
ML Engine — InsightForge AI
Guided AutoML: detects problem type, preprocesses, trains candidate
models, selects the best, and returns metrics + feature importance.
All logic is pure Python / scikit-learn — no route code here.
"""

from __future__ import annotations

import math
from typing import Any

import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    mean_absolute_error,
    mean_squared_error,
    r2_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

# ── Constants ─────────────────────────────────────────────────────────────────
MAX_TRAIN_ROWS  = 10_000   # cap for performance
MIN_ROWS        = 20       # minimum usable dataset size
TOP_FEATURES    = 15       # feature importance result size


# ── Type-safety helper ────────────────────────────────────────────────────────

def _safe(value: Any) -> Any:
    """Convert numpy / pandas scalars to native Python types."""
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating,)):
        v = float(value)
        return None if math.isnan(v) or math.isinf(v) else round(v, 4)
    if isinstance(value, (np.bool_,)):
        return bool(value)
    if isinstance(value, dict):
        return {str(k): _safe(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_safe(i) for i in value]
    if isinstance(value, float):
        return None if math.isnan(value) or math.isinf(value) else round(value, 4)
    return value


# ── Problem type detection ────────────────────────────────────────────────────

def _detect_problem_type(y: pd.Series) -> str:
    """
    Classification if target is string/object OR has ≤20 unique values.
    Otherwise Regression.
    """
    if pd.api.types.is_object_dtype(y.dtype) or pd.api.types.is_categorical_dtype(y.dtype):
        return "classification"
    if y.nunique() <= 20:
        return "classification"
    return "regression"


# ── Feature importance extraction ─────────────────────────────────────────────

def _feature_importance(
    pipeline: Pipeline,
    numeric_features: list[str],
    categorical_features: list[str],
) -> dict[str, float]:
    """
    Extract and rank top-N feature importances from the fitted pipeline.
    Handles both feature_importances_ (tree) and coef_ (linear) models.
    """
    model = pipeline.named_steps["model"]
    preprocessor: ColumnTransformer = pipeline.named_steps["pre"]

    # Build full feature name list (numeric first, then OHE-expanded categorical)
    feature_names: list[str] = list(numeric_features)
    if categorical_features:
        try:
            # cat transformer is now a Pipeline — OHE is the second step
            cat_pipe = preprocessor.named_transformers_["cat"]
            ohe: OneHotEncoder = cat_pipe.named_steps["encoder"]
            cat_names = ohe.get_feature_names_out(categorical_features).tolist()
            feature_names += cat_names
        except Exception:
            pass

    # Extract raw importance array
    importances: np.ndarray | None = None
    if hasattr(model, "feature_importances_"):
        importances = model.feature_importances_
    elif hasattr(model, "coef_"):
        coef = np.array(model.coef_)
        if coef.ndim > 1:
            importances = np.abs(coef).mean(axis=0)
        else:
            importances = np.abs(coef)

    if importances is None or len(feature_names) == 0:
        return {}

    # Align lengths (OHE may change size vs names if unknown categories exist)
    n = min(len(feature_names), len(importances))
    paired = list(zip(feature_names[:n], importances[:n].tolist()))
    paired.sort(key=lambda x: x[1], reverse=True)

    return {name: round(float(imp), 4) for name, imp in paired[:TOP_FEATURES]}


# ── Candidate model sets ──────────────────────────────────────────────────────

def _classification_candidates() -> dict[str, Any]:
    return {
        "LogisticRegression": LogisticRegression(max_iter=1000, random_state=42),
        "RandomForestClassifier": RandomForestClassifier(n_estimators=100, random_state=42),
    }


def _regression_candidates() -> dict[str, Any]:
    return {
        "LinearRegression": LinearRegression(),
        "RandomForestRegressor": RandomForestRegressor(n_estimators=100, random_state=42),
    }


# ── Metric computation ────────────────────────────────────────────────────────

def _classification_metrics(y_test: pd.Series, y_pred: np.ndarray) -> tuple[float, dict]:
    acc = float(accuracy_score(y_test, y_pred))
    cm  = confusion_matrix(y_test, y_pred).tolist()
    cr  = _safe(classification_report(y_test, y_pred, output_dict=True, zero_division=0))
    return acc, {
        "accuracy":               round(acc, 4),
        "confusion_matrix":       cm,
        "classification_report":  cr,
        "labels":                 [str(l) for l in sorted(y_test.unique())],
    }


def _regression_metrics(y_test: pd.Series, y_pred: np.ndarray) -> tuple[float, dict]:
    r2   = float(r2_score(y_test, y_pred))
    rmse = float(math.sqrt(mean_squared_error(y_test, y_pred)))
    mae  = float(mean_absolute_error(y_test, y_pred))
    return r2, {
        "r2":   round(r2,   4),
        "rmse": round(rmse, 4),
        "mae":  round(mae,  4),
    }


# ── Public API ────────────────────────────────────────────────────────────────

def train_model(df: pd.DataFrame, target_column: str) -> dict:
    """
    Run the full AutoML pipeline on the given DataFrame + target column.

    Returns a JSON-serialisable dict with:
        problem_type, best_model, metrics, all_model_metrics, feature_importance
    Raises:
        ValueError for invalid inputs.
    """
    # ── Validation ───────────────────────────────────────────────────────────
    if target_column not in df.columns:
        raise ValueError(f"Target column '{target_column}' not found in dataset.")

    df = df.dropna(subset=[target_column])

    if len(df) < MIN_ROWS:
        raise ValueError(
            f"Dataset has only {len(df)} usable rows after dropping missing targets. "
            f"Need at least {MIN_ROWS}."
        )

    # ── Row cap ───────────────────────────────────────────────────────────────
    if len(df) > MAX_TRAIN_ROWS:
        df = df.sample(MAX_TRAIN_ROWS, random_state=42)

    # ── Features & target ────────────────────────────────────────────────────
    X_raw = df.drop(columns=[target_column])
    y     = df[target_column].reset_index(drop=True)

    # Keep only numeric + object; drop datetime-like columns
    numeric_features     = X_raw.select_dtypes(include=["number"]).columns.tolist()
    categorical_features = X_raw.select_dtypes(include=["object", "category"]).columns.tolist()
    X = X_raw[numeric_features + categorical_features].reset_index(drop=True)

    if X.shape[1] == 0:
        raise ValueError("No usable feature columns found (all columns are datetime or empty).")

    # ── Problem type ─────────────────────────────────────────────────────────
    problem_type = _detect_problem_type(y)

    # ── Preprocessor ─────────────────────────────────────────────────────────
    transformers = []
    if numeric_features:
        # Impute NaN → mean, then standardise
        num_pipeline = Pipeline([
            ("imputer", SimpleImputer(strategy="mean")),
            ("scaler",  StandardScaler()),
        ])
        transformers.append(("num", num_pipeline, numeric_features))
    if categorical_features:
        # Impute NaN → most frequent, then OHE
        cat_pipeline = Pipeline([
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ])
        transformers.append(("cat", cat_pipeline, categorical_features))

    preprocessor = ColumnTransformer(transformers=transformers, remainder="drop")

    # ── Train/test split ─────────────────────────────────────────────────────
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42,
        stratify=y if problem_type == "classification" and y.nunique() <= 20 else None,
    )

    # ── Train candidates ─────────────────────────────────────────────────────
    candidates = (
        _classification_candidates() if problem_type == "classification"
        else _regression_candidates()
    )

    best_name:     str      = ""
    best_score:    float    = -float("inf")
    best_pipeline: Pipeline | None = None
    all_metrics:   dict     = {}

    for name, estimator in candidates.items():
        pipe = Pipeline([("pre", preprocessor), ("model", estimator)])
        pipe.fit(X_train, y_train)
        y_pred = pipe.predict(X_test)

        if problem_type == "classification":
            score, metrics = _classification_metrics(y_test, y_pred)
        else:
            score, metrics = _regression_metrics(y_test, y_pred)

        all_metrics[name] = metrics

        if score > best_score:
            best_score    = score
            best_name     = name
            best_pipeline = pipe

    # ── Feature importance ───────────────────────────────────────────────────
    feat_imp = _feature_importance(best_pipeline, numeric_features, categorical_features)

    return {
        "problem_type":      problem_type,
        "best_model":        best_name,
        "metrics":           all_metrics[best_name],
        "all_model_metrics": all_metrics,
        "feature_importance": feat_imp,
    }
