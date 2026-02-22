"""
Report Engine — InsightForge AI
Generates a professional multi-page PDF report using fpdf2.
All PDF logic lives here; no route code touches this directly.

NOTE: Helvetica uses Latin-1 encoding. All text is sanitised through
      _s() before being passed to fpdf to prevent encoding errors.
"""

from __future__ import annotations

from typing import Any

from fpdf import FPDF

# ── Palette ───────────────────────────────────────────────────────────────────
_HEADING    = (30,  64, 175)
_SUBHEADING = (51,  65,  85)
_TEXT       = (30,  41,  59)
_MUTED      = (100, 116, 139)
_WHITE      = (255, 255, 255)
_LIGHT_BG   = (241, 245, 249)

MAX_NUMERIC_COLS = 15
TOP_FEATURES     = 10

# ── Unicode → ASCII substitution map ─────────────────────────────────────────
_UNICODE_MAP = str.maketrans({
    "\u2014": "-",   # em dash  —
    "\u2013": "-",   # en dash  –
    "\u00b2": "2",   # superscript 2  ²
    "\u2019": "'",   # right single quote
    "\u2018": "'",   # left single quote
    "\u201c": '"',   # left double quote
    "\u201d": '"',   # right double quote
    "\u2026": "...", # ellipsis
    "\u00a0": " ",   # non-breaking space
})


def _s(value: Any, maxlen: int | None = None) -> str:
    """
    Convert *value* to a Latin-1-safe string.
    Replaces known special chars, then strips anything still outside Latin-1.
    """
    text = str(value)
    text = text.translate(_UNICODE_MAP)
    # Drop chars that latin-1 can't encode
    text = text.encode("latin-1", errors="replace").decode("latin-1")
    if maxlen:
        text = text[:maxlen]
    return text


# ── Base PDF class ────────────────────────────────────────────────────────────

class InsightForgePDF(FPDF):
    """Custom FPDF subclass with branded header and footer."""

    def __init__(self, filename: str = "dataset"):
        super().__init__(orientation="P", unit="mm", format="A4")
        self.filename = _s(filename, 80)
        self.set_auto_page_break(auto=True, margin=18)
        self.set_margins(left=18, top=18, right=18)

    def header(self):
        self.set_fill_color(*_HEADING)
        self.rect(0, 0, 210, 12, "F")
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(*_WHITE)
        self.set_y(3)
        self.cell(0, 6, "InsightForge AI - Automated Analytics Report", align="C")
        self.ln(10)

    def footer(self):
        self.set_y(-12)
        self.set_font("Helvetica", "", 8)
        self.set_text_color(*_MUTED)
        self.cell(0, 6, _s(f"Page {self.page_no()} | InsightForge AI"), align="C")

    # ── Primitives ────────────────────────────────────────────────────────────

    def section_title(self, text: str):
        self.ln(4)
        self.set_fill_color(*_HEADING)
        self.set_text_color(*_WHITE)
        self.set_font("Helvetica", "B", 11)
        self.cell(0, 8, _s(f"  {text}"), fill=True, new_x="LMARGIN", new_y="NEXT")
        self.ln(3)
        self.set_text_color(*_TEXT)

    def kv_row(self, key: str, value: Any, shade: bool = False):
        fill = shade
        if shade:
            self.set_fill_color(*_LIGHT_BG)
        else:
            self.set_fill_color(*_WHITE)
        self.set_font("Helvetica", "B", 9)
        self.set_text_color(*_SUBHEADING)
        self.cell(62, 7, _s(key), fill=fill)
        self.set_font("Helvetica", "", 9)
        self.set_text_color(*_TEXT)
        self.cell(0, 7, _s(value), fill=fill, new_x="LMARGIN", new_y="NEXT")

    def table_header(self, columns: list[tuple[str, int]]):
        self.set_fill_color(*_HEADING)
        self.set_text_color(*_WHITE)
        self.set_font("Helvetica", "B", 8)
        for label, w in columns:
            self.cell(w, 7, _s(label), border=0, fill=True)
        self.ln()
        self.set_text_color(*_TEXT)

    def table_row(self, cells: list[tuple[Any, int]], shade: bool = False):
        if shade:
            self.set_fill_color(*_LIGHT_BG)
        else:
            self.set_fill_color(*_WHITE)
        self.set_font("Helvetica", "", 8)
        for text, w in cells:
            self.cell(w, 6, _s(text), fill=True)
        self.ln()

    def note(self, text: str):
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(*_MUTED)
        self.multi_cell(0, 5, _s(text))
        self.set_text_color(*_TEXT)
        self.ln(1)


# ── Section builders ──────────────────────────────────────────────────────────

def _section_overview(pdf: InsightForgePDF, eda: dict, filename: str):
    pdf.section_title("1  Dataset Overview")
    overview = eda.get("dataset_overview", {})
    mv       = eda.get("missing_values", {})

    rows = overview.get("rows", 0)
    pdf.kv_row("File name",           filename,                               shade=True)
    pdf.kv_row("Total rows",          f"{rows:,}" if rows else "N/A",         shade=False)
    pdf.kv_row("Total columns",       overview.get("columns", "N/A"),         shade=True)
    pdf.kv_row("File size",           f"{overview.get('file_size_mb', 'N/A')} MB", shade=False)
    pdf.kv_row("Total missing cells", mv.get("total_missing", 0),             shade=True)
    pdf.kv_row("Missing %",           f"{mv.get('missing_percentage', 0)}%",  shade=False)

    col_types = eda.get("column_types", {})
    pdf.kv_row("Numeric columns",     len(col_types.get("numeric", [])),     shade=True)
    pdf.kv_row("Categorical columns", len(col_types.get("categorical", [])), shade=False)
    pdf.kv_row("Datetime columns",    len(col_types.get("datetime", [])),    shade=True)
    pdf.ln(3)


def _section_column_summary(pdf: InsightForgePDF, eda: dict):
    pdf.section_title("2  Column Summary")

    col_types = eda.get("column_types", {})
    mv_per    = eda.get("missing_values", {}).get("per_column", {})
    names     = eda.get("dataset_overview", {}).get("column_names", [])

    type_map: dict[str, str] = {}
    for t, cols in col_types.items():
        for c in cols:
            type_map[c] = t

    cols_def = [
        ("Column Name", 80), ("Type", 40),
        ("Missing %", 35),   ("Has Missing", 20),
    ]
    pdf.table_header(cols_def)

    for i, col in enumerate(names):
        dtype   = type_map.get(col, "unknown")
        missing = mv_per.get(col, 0)
        flag    = "Yes" if missing > 0 else "No"
        pdf.table_row(
            [(col, 80), (dtype, 40), (f"{missing}%", 35), (flag, 20)],
            shade=(i % 2 == 0),
        )
    pdf.ln(3)


def _section_numeric_summary(pdf: InsightForgePDF, eda: dict):
    numeric_summary = eda.get("numeric_summary", {})
    if not numeric_summary:
        return

    pdf.section_title("3  Numeric Summary")

    cols_to_show = list(numeric_summary.keys())[:MAX_NUMERIC_COLS]
    cols_def = [
        ("Column", 52), ("Count", 18), ("Mean", 24),
        ("Std",    22),  ("Min",   22), ("Max", 22),
    ]
    pdf.table_header(cols_def)

    for i, col in enumerate(cols_to_show):
        s = numeric_summary[col]
        pdf.table_row([
            (col,                     52),
            (s.get("count", "N/A"),   18),
            (s.get("mean",  "N/A"),   24),
            (s.get("std",   "N/A"),   22),
            (s.get("min",   "N/A"),   22),
            (s.get("max",   "N/A"),   22),
        ], shade=(i % 2 == 0))

    if len(numeric_summary) > MAX_NUMERIC_COLS:
        pdf.note(
            f"(Showing first {MAX_NUMERIC_COLS} of {len(numeric_summary)} numeric columns.)"
        )
    pdf.ln(3)


def _section_ml_results(pdf: InsightForgePDF, ml: dict | None):
    pdf.section_title("4  ML Model Results")

    if not ml:
        pdf.set_font("Helvetica", "I", 9)
        pdf.set_text_color(*_MUTED)
        pdf.cell(0, 7, "Model training not performed.")
        pdf.set_text_color(*_TEXT)
        pdf.ln(4)
        return

    problem_type = ml.get("problem_type", "N/A")
    best_model   = ml.get("best_model",   "N/A")
    metrics      = ml.get("metrics",      {})

    pdf.kv_row("Problem type", problem_type.capitalize(), shade=True)
    pdf.kv_row("Best model",   best_model,                shade=False)
    pdf.ln(2)

    pdf.set_font("Helvetica", "B", 9)
    pdf.set_text_color(*_SUBHEADING)
    pdf.cell(0, 6, "Performance Metrics:", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(1)

    if problem_type == "classification":
        pdf.kv_row("Accuracy", metrics.get("accuracy", "N/A"), shade=True)
    else:
        pdf.kv_row("R2 Score", metrics.get("r2",   "N/A"), shade=True)
        pdf.kv_row("RMSE",     metrics.get("rmse", "N/A"), shade=False)
        pdf.kv_row("MAE",      metrics.get("mae",  "N/A"), shade=True)

    feat_imp = ml.get("feature_importance", {})
    if feat_imp:
        pdf.ln(3)
        n = min(TOP_FEATURES, len(feat_imp))
        pdf.set_font("Helvetica", "B", 9)
        pdf.set_text_color(*_SUBHEADING)
        pdf.cell(0, 6, f"Top {n} Feature Importances:", new_x="LMARGIN", new_y="NEXT")
        pdf.ln(1)

        cols_def = [("Feature", 110), ("Importance", 40)]
        pdf.table_header(cols_def)
        for i, (feat, imp) in enumerate(list(feat_imp.items())[:TOP_FEATURES]):
            pdf.table_row([(feat, 110), (imp, 40)], shade=(i % 2 == 0))

    pdf.ln(3)


# ── Public API ────────────────────────────────────────────────────────────────

def generate_report(
    eda: dict[str, Any],
    filename: str = "dataset",
    ml_result: dict[str, Any] | None = None,
) -> bytes:
    """
    Build a professional PDF report and return raw bytes.

    Args:
        eda:       Full EDA result dict from analyze_dataset()
        filename:  Original uploaded file name (for display)
        ml_result: Latest ML training result dict (optional)

    Returns:
        PDF content as bytes (always starts with b'%PDF').
    """
    pdf = InsightForgePDF(filename=filename)
    pdf.add_page()

    # ── Title block ───────────────────────────────────────────────────────────
    pdf.ln(4)
    pdf.set_font("Helvetica", "B", 20)
    pdf.set_text_color(*_HEADING)
    pdf.cell(0, 12, "InsightForge AI", align="C", new_x="LMARGIN", new_y="NEXT")

    pdf.set_font("Helvetica", "", 12)
    pdf.set_text_color(*_MUTED)
    pdf.cell(0, 8, "Automated Analytics Report", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)

    pdf.set_font("Helvetica", "", 9)
    pdf.cell(0, 5, _s(f"Dataset: {filename}"), align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(6)

    # Divider line
    pdf.set_draw_color(*_HEADING)
    pdf.set_line_width(0.5)
    pdf.line(18, pdf.get_y(), 192, pdf.get_y())
    pdf.ln(6)

    pdf.set_text_color(*_TEXT)

    # ── Sections ──────────────────────────────────────────────────────────────
    _section_overview(pdf, eda, filename)
    _section_column_summary(pdf, eda)
    _section_numeric_summary(pdf, eda)
    _section_ml_results(pdf, ml_result)

    return bytes(pdf.output())
