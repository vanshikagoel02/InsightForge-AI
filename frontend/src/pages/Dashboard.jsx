import { useRef, useCallback, useState } from "react";
import { useDataset } from "../context/DatasetContext";
import { uploadDataset } from "../services/api";
import CorrelationHeatmap from "../components/charts/CorrelationHeatmap";
import HistogramChart from "../components/charts/HistogramChart";
import BarChart from "../components/charts/BarChart";

// ── Constants ─────────────────────────────────────────────────────────────────
const ACCEPTED_TYPES = [".csv", ".xlsx", ".xls"];
const MAX_MB = 20;

// ── Shared UI ─────────────────────────────────────────────────────────────────
function SectionTitle({ icon, children }) {
    return (
        <h2 className="flex items-center gap-2 text-xl font-bold text-white mb-5">
            <span>{icon}</span>
            {children}
        </h2>
    );
}

function StatCard({ label, value, icon }) {
    return (
        <div className="bg-surface-card border border-surface-border rounded-xl p-5 flex items-center gap-4">
            <span className="text-2xl">{icon}</span>
            <div>
                <p className="text-2xl font-bold text-white">{value ?? "—"}</p>
                <p className="text-slate-400 text-xs mt-0.5">{label}</p>
            </div>
        </div>
    );
}

function Spinner() {
    return (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
            <svg className="animate-spin h-10 w-10 text-primary-500" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <p className="text-slate-400 text-sm">Analyzing dataset…</p>
        </div>
    );
}

// ── Upload Widget ─────────────────────────────────────────────────────────────
function UploadWidget({ onResult }) {
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const inputRef = useRef(null);

    const validateFile = (file) => {
        const ext = "." + file.name.split(".").pop().toLowerCase();
        if (!ACCEPTED_TYPES.includes(ext))
            return `Unsupported type '${ext}'. Use .csv or .xlsx.`;
        if (file.size > MAX_MB * 1024 * 1024)
            return `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max ${MAX_MB} MB.`;
        return null;
    };

    const handleFile = useCallback((file) => {
        if (!file) return;
        const err = validateFile(file);
        if (err) { setError(err); return; }
        setSelectedFile(file);
        setError(null);
    }, []);

    const handleUpload = async () => {
        if (!selectedFile) return;
        setLoading(true);
        setError(null);
        try {
            const data = await uploadDataset(selectedFile);
            onResult(data, selectedFile.name);
            setSelectedFile(null);          // reset picker after success
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-surface-card border border-surface-border rounded-2xl p-6">
            {/* Drop zone */}
            <div
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files?.[0]); }}
                onClick={() => inputRef.current?.click()}
                className={`
          border-2 border-dashed rounded-xl px-8 py-10 flex flex-col items-center
          justify-center text-center cursor-pointer transition-all duration-200
          ${dragActive ? "border-primary-500 bg-primary-500/10"
                        : selectedFile ? "border-green-500/50 bg-green-500/5"
                            : "border-surface-border hover:border-primary-500/50 hover:bg-surface/50"}
        `}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                />
                {selectedFile ? (
                    <>
                        <span className="text-3xl mb-2">✅</span>
                        <p className="text-white font-semibold text-sm">{selectedFile.name}</p>
                        <p className="text-slate-400 text-xs mt-1">
                            {(selectedFile.size / 1024).toFixed(1)} KB — click to change
                        </p>
                    </>
                ) : (
                    <>
                        <span className="text-4xl mb-2">⬆️</span>
                        <p className="text-white font-semibold">
                            {dragActive ? "Drop it!" : "Drop a CSV / XLSX here"}
                        </p>
                        <p className="text-slate-400 text-xs mt-1">or click to browse · Max {MAX_MB} MB</p>
                    </>
                )}
            </div>

            {/* Error */}
            {error && (
                <div className="mt-3 flex gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                    <span>❌</span>
                    <p className="text-red-300 text-sm">{error}</p>
                </div>
            )}

            {/* Actions row */}
            <div className="mt-4 flex justify-end">
                <button
                    id="upload-btn"
                    onClick={handleUpload}
                    disabled={!selectedFile || loading}
                    className={`
            flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200
            ${selectedFile && !loading
                            ? "bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-600/30"
                            : "bg-surface-border text-slate-500 cursor-not-allowed"}
          `}
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                            </svg>
                            Analyzing…
                        </>
                    ) : "Analyze Dataset →"}
                </button>
            </div>
        </div>
    );
}

// ── Chart sections ────────────────────────────────────────────────────────────
function ChartsSection({ data }) {
    const { column_types, visualization_data } = data;
    const {
        correlation_matrix = {},
        numeric_distributions = {},
        categorical_distributions = {},
    } = visualization_data || {};

    const numericCols = column_types?.numeric || [];
    const categoricalCols = column_types?.categorical || [];
    const hasCorr = numericCols.length >= 2 && Object.keys(correlation_matrix).length > 0;
    const hasHist = numericCols.length > 0;
    const hasBars = categoricalCols.length > 0;

    return (
        <div className="mt-10 space-y-12">
            {hasCorr && (
                <section>
                    <SectionTitle icon="🔗">Correlation Analysis</SectionTitle>
                    <CorrelationHeatmap matrix={correlation_matrix} />
                </section>
            )}

            {hasHist && (
                <section>
                    <SectionTitle icon="📊">Numeric Distributions</SectionTitle>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        {numericCols.map((col) => (
                            <HistogramChart
                                key={col}
                                columnName={col}
                                values={numeric_distributions[col] || []}
                            />
                        ))}
                    </div>
                </section>
            )}

            {hasBars && (
                <section>
                    <SectionTitle icon="🏷️">Categorical Distributions</SectionTitle>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        {categoricalCols.map((col) => (
                            <BarChart
                                key={col}
                                columnName={col}
                                valueCounts={categorical_distributions[col] || {}}
                            />
                        ))}
                    </div>
                </section>
            )}

            {!hasCorr && !hasHist && !hasBars && (
                <p className="text-slate-500 text-center py-12">
                    No visualizable columns found in this dataset.
                </p>
            )}
        </div>
    );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
    // ✅ Global context — survives tab switching and page refresh
    const { dataset, setDataset, clearDataset } = useDataset();

    const handleResult = (eda, filename) => {
        setDataset({ eda, filename });
    };

    const handleClear = () => {
        clearDataset();
    };

    const eda = dataset?.eda;
    const filename = dataset?.filename;
    const overview = eda?.dataset_overview;

    return (
        <div className="p-8 max-w-7xl mx-auto">

            {/* ── Header ── */}
            <div className="flex items-start justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                    <p className="text-slate-400 mt-1">
                        Upload a dataset to visualize distributions, correlations, and more.
                    </p>
                </div>

                {/* Clear Dataset button — only shown when data exists */}
                {eda && (
                    <button
                        id="clear-dataset-btn"
                        onClick={handleClear}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30
                       text-red-400 hover:bg-red-500/20 hover:text-red-300 text-sm font-semibold
                       transition-all duration-200"
                    >
                        🗑️ Clear Dataset
                    </button>
                )}
            </div>

            {/* ── Upload widget (always visible) ── */}
            <UploadWidget onResult={handleResult} />

            {/* ── Results ── */}
            {eda && (
                <>
                    {/* Metadata row */}
                    <div className="mt-8">
                        <p className="text-slate-400 text-sm mb-4">
                            📁 <span className="text-white font-medium">{filename}</span>
                            {" — "}
                            {overview?.rows?.toLocaleString()} rows · {overview?.columns} columns · {overview?.file_size_mb} MB
                            <span className="ml-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                               bg-green-500/15 border border-green-500/25 text-green-400 text-xs font-medium">
                                ✓ Persisted
                            </span>
                        </p>

                        {/* Stat cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <StatCard label="Rows" value={overview?.rows?.toLocaleString()} icon="🗂️" />
                            <StatCard label="Columns" value={overview?.columns} icon="📋" />
                            <StatCard label="Numeric" value={eda.column_types?.numeric?.length} icon="🔢" />
                            <StatCard label="Categorical" value={eda.column_types?.categorical?.length} icon="🏷️" />
                        </div>
                    </div>

                    {/* Charts */}
                    <ChartsSection data={eda} />
                </>
            )}

            {/* ── Empty state ── */}
            {!eda && (
                <div className="mt-8 bg-surface-card border border-surface-border rounded-xl p-12
                        flex flex-col items-center justify-center text-center">
                    <span className="text-5xl mb-4">📊</span>
                    <p className="text-white font-semibold">No dataset loaded</p>
                    <p className="text-slate-400 text-sm mt-1">
                        Drop a CSV or XLSX above to generate interactive charts.
                    </p>
                </div>
            )}
        </div>
    );
}
