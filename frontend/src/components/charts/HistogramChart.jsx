import Plot from "react-plotly.js";

/**
 * HistogramChart — renders a Plotly histogram for one numeric column.
 *
 * Props:
 *   columnName  {string}   — column label shown on x-axis / title
 *   values      {number[]} — raw numeric values (already filtered by backend ≤5000)
 */
export default function HistogramChart({ columnName, values }) {
    if (!values || values.length === 0) return null;

    return (
        <div className="bg-surface-card border border-surface-border rounded-xl p-4 overflow-hidden">
            <Plot
                data={[
                    {
                        x: values,
                        type: "histogram",
                        marker: {
                            color: "rgba(99, 179, 237, 0.75)",   // soft blue
                            line: { color: "rgba(99, 179, 237, 1)", width: 1 },
                        },
                        hovertemplate: "Range: %{x}<br>Count: %{y}<extra></extra>",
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
                        title: { text: columnName, font: { color: "#94a3b8", size: 11 } },
                        color: "#64748b",
                        gridcolor: "#1e293b",
                        zerolinecolor: "#334155",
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
                    margin: { t: 48, r: 16, b: 48, l: 52 },
                    bargap: 0.05,
                    autosize: true,
                    showlegend: false,
                    height: 380,
                }}
                config={{ displayModeBar: false, responsive: true }}
                style={{ width: "100%" }}
                useResizeHandler
            />
        </div>
    );
}
