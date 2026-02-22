import Plot from "react-plotly.js";

/**
 * BarChart — Plotly bar chart for a categorical column's value counts.
 *
 * Props:
 *   columnName   {string}  — column label shown in title
 *   valueCounts  {Object}  — { category: count } dict (top N from backend)
 */
export default function BarChart({ columnName, valueCounts }) {
    if (!valueCounts || Object.keys(valueCounts).length === 0) return null;

    const categories = Object.keys(valueCounts);
    const counts = Object.values(valueCounts);

    return (
        <div className="bg-surface-card border border-surface-border rounded-xl p-4 overflow-hidden">
            <Plot
                data={[
                    {
                        x: categories,
                        y: counts,
                        type: "bar",
                        marker: {
                            color: categories.map((_, i) =>
                                `hsl(${220 + (i * 22) % 140}, 70%, ${50 + (i % 3) * 6}%)`
                            ),
                            opacity: 0.85,
                        },
                        hovertemplate: "%{x}: %{y}<extra></extra>",
                        name: columnName,
                    },
                ]}
                layout={{
                    title: {
                        text: columnName,
                        font: { color: "#f1f5f9", size: 14 },
                        x: 0.02,
                    },
                    xaxis: {
                        color: "#64748b",
                        tickangle: categories.length > 6 ? -35 : 0,
                        tickfont: { color: "#94a3b8", size: 11 },
                        gridcolor: "#1e293b",
                    },
                    yaxis: {
                        title: { text: "Count", font: { color: "#94a3b8", size: 11 } },
                        color: "#64748b",
                        gridcolor: "#1e293b",
                        zerolinecolor: "#334155",
                    },
                    plot_bgcolor: "#0f172a",
                    paper_bgcolor: "transparent",
                    font: { color: "#94a3b8", family: "Inter, sans-serif" },
                    margin: { t: 48, r: 16, b: 72, l: 52 },
                    autosize: true,
                    showlegend: false,
                    height: 380,
                    bargap: 0.25,
                }}
                config={{ displayModeBar: false, responsive: true }}
                style={{ width: "100%" }}
                useResizeHandler
            />
        </div>
    );
}
