import { useState, useRef, useCallback } from "react";
import { uploadDataset } from "../services/api";

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ label, value, icon }) {
    return (
        <div className="bg-surface-card border border-surface-border rounded-xl p-5 flex items-center gap-4">
            <span className="text-3xl">{icon}</span>
            <div>
                <p className="text-xl font-bold text-white">{value}</p>
                <p className="text-slate-400 text-xs mt-0.5">{label}</p>
            </div>
        </div>
    );
}

function SectionTitle({ children }) {
    return (
        <h2 className="text-lg font-semibold text-white mb-3 border-l-4 border-primary-500 pl-3">
            {children}
        </h2>
    );
}

function Table({ headers, rows }) {
    return (
        <div className="overflow-x-auto rounded-xl border border-surface-border">
            <table className="w-full text-sm">
                <thead className="bg-surface-border/50">
                    <tr>
                        {headers.map((h) => (
                            <th
                                key={h}
                                className="text-left px-4 py-2.5 text-slate-300 font-semibold whitespace-nowrap"
                            >
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr
                            key={i}
                            className={i % 2 === 0 ? "bg-surface-card" : "bg-surface"}
                        >
                            {row.map((cell, j) => (
                                <td
                                    key={j}
                                    className="px-4 py-2.5 text-slate-300 whitespace-nowrap font-mono text-xs"
                                >
                                    {cell ?? <span className="text-slate-600">—</span>}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Badge({ label, color }) {
    const colours = {
        blue: "bg-blue-500/20 text-blue-300 border-blue-500/30",
        purple: "bg-purple-500/20 text-purple-300 border-purple-500/30",
        green: "bg-green-500/20 text-green-300 border-green-500/30",
        slate: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    };
    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colours[color] || colours.slate}`}
        >
            {label}
        </span>
    );
}

// ── Results display ───────────────────────────────────────────────────────────

function Results({ data }) {
    const { dataset_overview, column_types, missing_values, numeric_summary, categorical_summary } = data;

    return (
        <div className="mt-8 space-y-8">

            {/* ── Overview cards ── */}
            <section>
                <SectionTitle>📊 Dataset Overview</SectionTitle>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <StatCard label="Rows" value={dataset_overview.rows.toLocaleString()} icon="🗂️" />
                    <StatCard label="Columns" value={dataset_overview.columns} icon="📋" />
                    <StatCard label="File Size" value={`${dataset_overview.file_size_mb} MB`} icon="💾" />
                </div>
            </section>

            {/* ── Column types ── */}
            <section>
                <SectionTitle>🏷️ Column Types</SectionTitle>
                <div className="bg-surface-card border border-surface-border rounded-xl p-5 space-y-3">
                    {[
                        { label: "Numeric", cols: column_types.numeric, color: "blue" },
                        { label: "Categorical", cols: column_types.categorical, color: "purple" },
                        { label: "Datetime", cols: column_types.datetime, color: "green" },
                    ].map(({ label, cols, color }) => (
                        <div key={label} className="flex items-start gap-3">
                            <span className="text-slate-400 text-xs w-24 pt-0.5 shrink-0">{label}</span>
                            <div className="flex flex-wrap gap-1.5">
                                {cols.length > 0
                                    ? cols.map((c) => <Badge key={c} label={c} color={color} />)
                                    : <span className="text-slate-600 text-xs">None detected</span>}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── Missing values ── */}
            <section>
                <SectionTitle>⚠️ Missing Values</SectionTitle>
                <div className="flex gap-4 mb-4">
                    <StatCard label="Total Missing" value={missing_values.total_missing} icon="🔍" />
                    <StatCard label="Missing %" value={`${missing_values.missing_percentage ?? 0}%`} icon="📉" />
                </div>

                {Object.keys(missing_values.per_column).length > 0 ? (
                    <Table
                        headers={["Column", "Missing %"]}
                        rows={Object.entries(missing_values.per_column).map(([col, pct]) => [
                            col,
                            `${pct}%`,
                        ])}
                    />
                ) : (
                    <p className="text-green-400 text-sm bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3">
                        ✅ No missing values detected.
                    </p>
                )}
            </section>

            {/* ── Numeric summary ── */}
            {Object.keys(numeric_summary).length > 0 && (
                <section>
                    <SectionTitle>🔢 Numeric Summary</SectionTitle>
                    <Table
                        headers={["Column", "Count", "Mean", "Median", "Std Dev", "Min", "Max"]}
                        rows={Object.entries(numeric_summary).map(([col, s]) => [
                            col,
                            s.count,
                            s.mean,
                            s.median,
                            s.std,
                            s.min,
                            s.max,
                        ])}
                    />
                </section>
            )}

            {/* ── Categorical summary ── */}
            {Object.keys(categorical_summary).length > 0 && (
                <section>
                    <SectionTitle>🏷️ Categorical Summary</SectionTitle>
                    <div className="space-y-4">
                        {Object.entries(categorical_summary).map(([col, s]) => (
                            <div key={col} className="bg-surface-card border border-surface-border rounded-xl p-4">
                                <p className="text-white font-semibold mb-2">
                                    {col}
                                    <span className="ml-2 text-xs text-slate-400">
                                        {s.unique_count} unique value{s.unique_count !== 1 ? "s" : ""}
                                    </span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {Object.entries(s.top_5_values).map(([val, cnt]) => (
                                        <span
                                            key={val}
                                            className="px-2.5 py-1 rounded-lg bg-surface-border text-slate-300 text-xs"
                                        >
                                            {val}{" "}
                                            <span className="text-slate-500">×{cnt}</span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}

// ── Main Upload page ──────────────────────────────────────────────────────────

const ACCEPTED_TYPES = [".csv", ".xlsx", ".xls"];
const MAX_MB = 20;

export default function Upload() {
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const inputRef = useRef(null);

    // ── File validation ──
    const validateFile = (file) => {
        const ext = "." + file.name.split(".").pop().toLowerCase();
        if (!ACCEPTED_TYPES.includes(ext)) {
            return `Unsupported file type '${ext}'. Please upload a .csv or .xlsx file.`;
        }
        if (file.size > MAX_MB * 1024 * 1024) {
            return `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max allowed: ${MAX_MB} MB.`;
        }
        return null;
    };

    const handleFileChange = useCallback((file) => {
        if (!file) return;
        const err = validateFile(file);
        if (err) { setError(err); setSelectedFile(null); return; }
        setSelectedFile(file);
        setResult(null);
        setError(null);
    }, []);

    // ── Drag & drop ──
    const onDragOver = (e) => { e.preventDefault(); setDragActive(true); };
    const onDragLeave = () => setDragActive(false);
    const onDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFileChange(file);
    };

    // ── Upload ──
    const handleUpload = async () => {
        if (!selectedFile) return;
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await uploadDataset(selectedFile);
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Upload Dataset</h1>
                <p className="text-slate-400 mt-1">
                    Upload a CSV or XLSX file to instantly get an AI-powered dataset summary.
                </p>
            </div>

            {/* Drop Zone */}
            <div
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
                className={`
          relative border-2 border-dashed rounded-2xl p-12 flex flex-col items-center
          justify-center text-center cursor-pointer transition-all duration-200
          ${dragActive
                        ? "border-primary-500 bg-primary-500/10"
                        : selectedFile
                            ? "border-green-500/50 bg-green-500/5"
                            : "border-surface-border hover:border-primary-500/60 hover:bg-surface-card"
                    }
        `}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                />

                {selectedFile ? (
                    <>
                        <span className="text-4xl mb-3">✅</span>
                        <p className="text-white font-semibold">{selectedFile.name}</p>
                        <p className="text-slate-400 text-sm mt-1">
                            {(selectedFile.size / 1024).toFixed(1)} KB — Click to change file
                        </p>
                    </>
                ) : (
                    <>
                        <span className="text-5xl mb-4">⬆️</span>
                        <p className="text-white font-semibold text-lg">
                            {dragActive ? "Drop it here!" : "Drag & drop your file here"}
                        </p>
                        <p className="text-slate-400 text-sm mt-1">
                            or <span className="text-primary-400 underline">browse</span> — CSV, XLSX · Max {MAX_MB} MB
                        </p>
                    </>
                )}
            </div>

            {/* Error Banner */}
            {error && (
                <div className="mt-4 flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-xl px-5 py-4">
                    <span className="text-xl">❌</span>
                    <p className="text-red-300 text-sm leading-relaxed">{error}</p>
                </div>
            )}

            {/* Upload button */}
            <div className="mt-5 flex justify-end">
                <button
                    onClick={handleUpload}
                    disabled={!selectedFile || loading}
                    id="upload-btn"
                    className={`
            flex items-center gap-2 px-7 py-3 rounded-xl font-semibold text-sm transition-all duration-200
            ${selectedFile && !loading
                            ? "bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-600/30"
                            : "bg-surface-border text-slate-500 cursor-not-allowed"
                        }
          `}
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                            </svg>
                            Analyzing…
                        </>
                    ) : (
                        "Analyze Dataset →"
                    )}
                </button>
            </div>

            {/* Results */}
            {result && <Results data={result} />}
        </div>
    );
}
