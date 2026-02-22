import { useState } from "react";
import { useDataset } from "../context/DatasetContext";
import { trainModel } from "../services/api";
import FeatureImportanceChart from "../components/charts/FeatureImportanceChart";

// ── Helpers ───────────────────────────────────────────────────────────────────
function SectionTitle({ icon, children }) {
    return (
        <h2 className="flex items-center gap-2 text-lg font-bold text-white mb-4">
            <span>{icon}</span>
            {children}
        </h2>
    );
}

function MetricCard({ label, value, color = "blue" }) {
    const colors = {
        blue: "bg-blue-500/10  border-blue-500/25  text-blue-300",
        green: "bg-green-500/10 border-green-500/25 text-green-300",
        purple: "bg-purple-500/10 border-purple-500/25 text-purple-300",
        amber: "bg-amber-500/10 border-amber-500/25 text-amber-300",
    };
    return (
        <div className={`border rounded-xl p-4 flex flex-col items-center ${colors[color]}`}>
            <span className="text-2xl font-bold">{value ?? "—"}</span>
            <span className="text-xs mt-1 opacity-80">{label}</span>
        </div>
    );
}

function Badge({ label, variant }) {
    const styles = {
        classification: "bg-purple-500/15 border-purple-500/30 text-purple-300",
        regression: "bg-amber-500/15  border-amber-500/30  text-amber-300",
        model: "bg-blue-500/15   border-blue-500/30   text-blue-300",
    };
    return (
        <span className={`px-3 py-1 rounded-full border text-xs font-semibold ${styles[variant] || styles.model}`}>
            {label}
        </span>
    );
}

function Spinner({ text }) {
    return (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
            <svg className="animate-spin h-10 w-10 text-primary-500" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <p className="text-slate-400 text-sm">{text || "Working…"}</p>
        </div>
    );
}

// ── Confusion Matrix Table ────────────────────────────────────────────────────
function ConfusionMatrix({ matrix, labels }) {
    if (!matrix || matrix.length === 0) return null;
    return (
        <div className="overflow-x-auto">
            <table className="text-xs border-collapse mx-auto">
                <thead>
                    <tr>
                        <th className="p-2 text-slate-500" colSpan={2} />
                        <th className="p-2 text-slate-400 text-center" colSpan={matrix[0].length}>
                            Predicted
                        </th>
                    </tr>
                    <tr>
                        <th className="p-2 text-slate-500" />
                        <th className="p-2 text-slate-500" />
                        {(labels || matrix[0].map((_, i) => `C${i}`)).map((l, i) => (
                            <th key={i} className="p-2 text-slate-400 font-semibold">{l}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {matrix.map((row, ri) => (
                        <tr key={ri}>
                            {ri === 0 && (
                                <td
                                    rowSpan={matrix.length}
                                    className="p-2 text-slate-400 text-xs"
                                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                                >
                                    Actual
                                </td>
                            )}
                            <td className="p-2 text-slate-400 font-semibold text-right">
                                {(labels || [])[ri] || `C${ri}`}
                            </td>
                            {row.map((cell, ci) => (
                                <td
                                    key={ci}
                                    className={`p-3 text-center font-bold rounded ${ri === ci
                                            ? "bg-primary-600/30 text-primary-300 border border-primary-500/30"
                                            : "bg-surface-border/50 text-slate-300"
                                        }`}
                                >
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// ── All Models Comparison Table ───────────────────────────────────────────────
function ModelComparisonTable({ allMetrics, problemType, bestModel }) {
    const models = Object.keys(allMetrics);
    const metricKey = problemType === "classification" ? "accuracy" : "r2";
    const metricLabel = problemType === "classification" ? "Accuracy" : "R²";

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead>
                    <tr className="border-b border-surface-border">
                        <th className="py-2 px-3 text-slate-400 font-medium">Model</th>
                        <th className="py-2 px-3 text-slate-400 font-medium text-right">{metricLabel}</th>
                        {problemType === "regression" && (
                            <>
                                <th className="py-2 px-3 text-slate-400 font-medium text-right">RMSE</th>
                                <th className="py-2 px-3 text-slate-400 font-medium text-right">MAE</th>
                            </>
                        )}
                        <th className="py-2 px-3 text-slate-400 font-medium text-center">Winner</th>
                    </tr>
                </thead>
                <tbody>
                    {models.map((name) => {
                        const m = allMetrics[name];
                        const isBest = name === bestModel;
                        return (
                            <tr key={name} className={`border-b border-surface-border/50 ${isBest ? "bg-primary-500/5" : ""}`}>
                                <td className="py-2.5 px-3 text-white font-medium">{name}</td>
                                <td className="py-2.5 px-3 text-right text-slate-300">
                                    {m[metricKey] ?? "—"}
                                </td>
                                {problemType === "regression" && (
                                    <>
                                        <td className="py-2.5 px-3 text-right text-slate-300">{m.rmse ?? "—"}</td>
                                        <td className="py-2.5 px-3 text-right text-slate-300">{m.mae ?? "—"}</td>
                                    </>
                                )}
                                <td className="py-2.5 px-3 text-center">
                                    {isBest ? <span className="text-green-400 font-bold">✓ Best</span> : <span className="text-slate-600">—</span>}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

// ── Results display ───────────────────────────────────────────────────────────
function Results({ result }) {
    const { problem_type, best_model, metrics, all_model_metrics, feature_importance } = result;
    const isClassification = problem_type === "classification";

    return (
        <div className="mt-8 space-y-8">

            {/* Problem Type & Best Model */}
            <div className="bg-surface-card border border-surface-border rounded-xl p-5">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                    <Badge label={problem_type === "classification" ? "🔷 Classification" : "📈 Regression"} variant={problem_type} />
                    <Badge label={`🏆 ${best_model}`} variant="model" />
                </div>

                {/* Key Metrics */}
                <SectionTitle icon="📊">Best Model Metrics</SectionTitle>
                {isClassification ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <MetricCard label="Accuracy" value={metrics.accuracy} color="green" />
                        <MetricCard label="Classes" value={metrics.labels?.length ?? "—"} color="blue" />
                        <MetricCard label="Samples" value={metrics.classification_report?.["weighted avg"]?.support ?? "—"} color="purple" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <MetricCard label="R² Score" value={metrics.r2} color="green" />
                        <MetricCard label="RMSE" value={metrics.rmse} color="amber" />
                        <MetricCard label="MAE" value={metrics.mae} color="purple" />
                    </div>
                )}
            </div>

            {/* Confusion Matrix */}
            {isClassification && metrics.confusion_matrix && (
                <div className="bg-surface-card border border-surface-border rounded-xl p-5">
                    <SectionTitle icon="🔲">Confusion Matrix</SectionTitle>
                    <ConfusionMatrix
                        matrix={metrics.confusion_matrix}
                        labels={metrics.labels}
                    />
                </div>
            )}

            {/* All Models Comparison */}
            {all_model_metrics && Object.keys(all_model_metrics).length > 1 && (
                <div className="bg-surface-card border border-surface-border rounded-xl p-5">
                    <SectionTitle icon="⚖️">Model Comparison</SectionTitle>
                    <ModelComparisonTable
                        allMetrics={all_model_metrics}
                        problemType={problem_type}
                        bestModel={best_model}
                    />
                </div>
            )}

            {/* Feature Importance */}
            {feature_importance && Object.keys(feature_importance).length > 0 && (
                <div className="bg-surface-card border border-surface-border rounded-xl p-5">
                    <SectionTitle icon="🔑">Feature Importance</SectionTitle>
                    <FeatureImportanceChart importance={feature_importance} />
                </div>
            )}
        </div>
    );
}

// ── Main MLModels Page ────────────────────────────────────────────────────────
export default function MLModels() {
    const { dataset } = useDataset();

    const [targetColumn, setTargetColumn] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const eda = dataset?.eda;
    const datasetId = eda?.dataset_id;
    const columns = eda?.dataset_overview?.column_names || [];
    const canTrain = !!datasetId && !!targetColumn && !loading;

    const handleTrain = async () => {
        if (!canTrain) return;
        setLoading(true);
        setResult(null);
        setError(null);
        try {
            const data = await trainModel(datasetId, targetColumn);
            setResult(data);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto">

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">ML Models</h1>
                <p className="text-slate-400 mt-1">
                    Automatically train and evaluate the best model for your dataset.
                </p>
            </div>

            {/* No dataset guard */}
            {!eda && (
                <div className="bg-surface-card border border-surface-border rounded-xl p-12
                        flex flex-col items-center text-center">
                    <span className="text-5xl mb-4">🤖</span>
                    <p className="text-white font-semibold">No dataset loaded</p>
                    <p className="text-slate-400 text-sm mt-1">
                        Go to the <strong>Dashboard</strong> and upload a dataset first, then return here.
                    </p>
                </div>
            )}

            {/* Training configuration */}
            {eda && (
                <div className="bg-surface-card border border-surface-border rounded-2xl p-6 space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            Target Column <span className="text-red-400">*</span>
                        </label>
                        <select
                            id="target-column-select"
                            value={targetColumn}
                            onChange={(e) => { setTargetColumn(e.target.value); setResult(null); setError(null); }}
                            className="w-full bg-surface border border-surface-border rounded-xl px-4 py-2.5
                         text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500
                         transition-all duration-200"
                        >
                            <option value="">— Select target column —</option>
                            {columns.map((col) => (
                                <option key={col} value={col}>{col}</option>
                            ))}
                        </select>
                        <p className="text-slate-500 text-xs mt-1.5">
                            The column you want to predict (label / outcome).
                        </p>
                    </div>

                    {/* Dataset info */}
                    <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                        <span>📁 {dataset.filename}</span>
                        <span>·</span>
                        <span>🗂️ {eda.dataset_overview?.rows?.toLocaleString()} rows</span>
                        <span>·</span>
                        <span>📋 {eda.dataset_overview?.columns} columns</span>
                        {!datasetId && (
                            <span className="text-amber-400 ml-2">
                                ⚠️ Dataset ID missing — please re-upload from Dashboard
                            </span>
                        )}
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="flex gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                            <span>❌</span>
                            <p className="text-red-300 text-sm">{error}</p>
                        </div>
                    )}

                    {/* Train button */}
                    <div className="flex justify-end">
                        <button
                            id="train-model-btn"
                            onClick={handleTrain}
                            disabled={!canTrain}
                            className={`
                flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200
                ${canTrain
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
                                    Training…
                                </>
                            ) : "🚀 Train Model"}
                        </button>
                    </div>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <Spinner text="Training candidates & selecting best model…" />
            )}

            {/* Results */}
            {result && !loading && <Results result={result} />}
        </div>
    );
}
