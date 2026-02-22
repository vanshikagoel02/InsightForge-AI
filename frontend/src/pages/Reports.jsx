import { useState } from "react";
import { useDataset } from "../context/DatasetContext";

// ── Download helper ───────────────────────────────────────────────────────────
async function downloadReport(datasetId, filename) {
    const params = new URLSearchParams({
        dataset_id: datasetId,
        filename: filename || "dataset",
    });

    const response = await fetch(
        `http://localhost:8000/api/generate-report?${params.toString()}`,
        { method: "GET" }
    );

    if (!response.ok) {
        // Try to parse error JSON
        let msg = `Server error (${response.status})`;
        try {
            const body = await response.json();
            msg = body?.detail?.error || body?.detail || msg;
        } catch (_) { /* ignore */ }
        throw new Error(msg);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "InsightForge_Report.pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ── Feature chips ─────────────────────────────────────────────────────────────
function FeatureChip({ icon, label }) {
    return (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl
                        bg-surface border border-surface-border text-slate-300 text-sm">
            <span>{icon}</span>
            <span>{label}</span>
        </div>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Reports() {
    const { dataset } = useDataset();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const eda = dataset?.eda;
    const datasetId = eda?.dataset_id;
    const filename = dataset?.filename || "dataset";
    const canDownload = !!datasetId && !loading;

    const handleDownload = async () => {
        if (!canDownload) return;
        setLoading(true);
        setError(null);
        setSuccess(false);
        try {
            await downloadReport(datasetId, filename);
            setSuccess(true);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">Export Report</h1>
                <p className="text-slate-400 mt-1">
                    Download a comprehensive PDF report of your dataset and ML results.
                </p>
            </div>

            {/* No dataset guard */}
            {!eda && (
                <div className="bg-surface-card border border-surface-border rounded-2xl p-12
                                flex flex-col items-center text-center">
                    <span className="text-5xl mb-4">📄</span>
                    <p className="text-white font-semibold">No dataset loaded</p>
                    <p className="text-slate-400 text-sm mt-1">
                        Go to the <strong>Dashboard</strong> and upload a dataset first,
                        then return here to export a report.
                    </p>
                </div>
            )}

            {/* Report config card */}
            {eda && (
                <>
                    <div className="bg-surface-card border border-surface-border rounded-2xl p-6 space-y-6">

                        {/* Report contents preview */}
                        <div>
                            <h2 className="text-base font-semibold text-white mb-3">
                                Report Includes
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <FeatureChip icon="🗂️" label="Dataset Overview" />
                                <FeatureChip icon="📋" label="Column Summary" />
                                <FeatureChip icon="📊" label="Numeric Statistics" />
                                <FeatureChip icon="🤖" label="ML Results" />
                            </div>
                            <p className="text-slate-500 text-xs mt-3">
                                ML Results section will be included if you have trained a model
                                on the <strong className="text-slate-400">ML Models</strong> page.
                            </p>
                        </div>

                        {/* Dataset snapshot */}
                        <div className="border-t border-surface-border pt-4 flex flex-wrap gap-4 text-sm text-slate-400">
                            <span>📁 {filename}</span>
                            <span>·</span>
                            <span>🗂️ {eda.dataset_overview?.rows?.toLocaleString()} rows</span>
                            <span>·</span>
                            <span>📋 {eda.dataset_overview?.columns} columns</span>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="flex gap-2 bg-red-500/10 border border-red-500/30
                                            rounded-xl px-4 py-3">
                                <span>❌</span>
                                <p className="text-red-300 text-sm">{error}</p>
                            </div>
                        )}

                        {/* Success */}
                        {success && !error && (
                            <div className="flex gap-2 bg-green-500/10 border border-green-500/30
                                            rounded-xl px-4 py-3">
                                <span>✅</span>
                                <p className="text-green-300 text-sm">
                                    Report downloaded successfully!
                                </p>
                            </div>
                        )}

                        {/* Download button */}
                        <div className="flex justify-end">
                            <button
                                id="download-report-btn"
                                onClick={handleDownload}
                                disabled={!canDownload}
                                className={`
                                    flex items-center gap-2 px-7 py-3 rounded-xl font-semibold
                                    text-sm transition-all duration-200
                                    ${canDownload
                                        ? "bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-600/30 hover:scale-[1.02]"
                                        : "bg-surface-border text-slate-500 cursor-not-allowed"}
                                `}
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                            <circle className="opacity-25" cx="12" cy="12" r="10"
                                                stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor"
                                                d="M4 12a8 8 0 018-8v8z" />
                                        </svg>
                                        Generating…
                                    </>
                                ) : (
                                    <>
                                        <span>📥</span>
                                        Download Report
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
