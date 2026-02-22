import Plot from "react-plotly.js";

/**
 * FeatureImportanceChart — horizontal bar chart for ML feature importances.
 *
 * Props:
 *   importance  {Object}  — { feature_name: importance_value } already sorted top-N
 */
export default function FeatureImportanceChart({ importance }) {
    if (!importance || Object.keys(importance).length === 0) return null;

    const features = Object.keys(importance);
    const values = Object.values(importance);

    // Horizontal bar: y = features (reversed so highest is on top), x = importance
    return (
        <div className="bg-surface-card border border-surface-border rounded-xl p-4 overflow-hidden">
            <Plot
                data={[
                    {
                        type: "bar",
                        orientation: "h",
                        x: values,
                        y: features,
                        marker: {
                            color: values.map((_, i) =>
                                `hsl(${200 + (i * 15) % 120}, 70%, ${52 + (i % 3) * 5}%)`
                            ),
                            opacity: 0.85,
                        },
                        hovertemplate: "%{y}: %{x:.4f}<extra></extra>",
                    },
                ]}
                layout={{
                    title: {
                        text: "Feature Importance (Top 15)",
                        font: { color: "#f1f5f9", size: 14 },
                        x: 0.02,
                    },
                    xaxis: {
                        title: { text: "Importance", font: { color: "#94a3b8", size: 11 } },
                        color: "#64748b",
                        gridcolor: "#1e293b",
                        zerolinecolor: "#334155",
                    },
                    yaxis: {
                        color: "#64748b",
                        tickfont: { color: "#94a3b8", size: 11 },
                        autorange: "reversed",   // highest importance at top
                    },
                    plot_bgcolor: "#0f172a",
                    paper_bgcolor: "transparent",
                    font: { color: "#94a3b8", family: "Inter, sans-serif" },
                    margin: { t: 48, r: 20, b: 48, l: 180 },
                    autosize: true,
                    showlegend: false,
                    height: Math.max(320, features.length * 28 + 80),
                }}
                config={{ displayModeBar: false, responsive: true }}
                style={{ width: "100%" }}
                useResizeHandler
            />
        </div>
    );
}
