import Plot from "react-plotly.js";

/**
 * CorrelationHeatmap — Plotly heatmap of the Pearson correlation matrix.
 *
 * Props:
 *   matrix  {Object}  — nested dict { col: { col: r } } from backend
 */
export default function CorrelationHeatmap({ matrix }) {
    if (!matrix || Object.keys(matrix).length < 2) return null;

    const labels = Object.keys(matrix);
    // Build z as a 2-D array row=labels[i], col=labels[j]
    const z = labels.map((row) =>
        labels.map((col) => {
            const val = matrix[row]?.[col];
            return val == null ? 0 : val;
        })
    );

    // Text annotations inside each cell
    const text = z.map((row) => row.map((v) => v.toFixed(2)));

    return (
        <div className="bg-surface-card border border-surface-border rounded-xl p-4 overflow-hidden">
            <Plot
                data={[
                    {
                        type: "heatmap",
                        x: labels,
                        y: labels,
                        z,
                        text,
                        texttemplate: "%{text}",
                        colorscale: "Viridis",
                        zmin: -1,
                        zmax: 1,
                        colorbar: {
                            tickfont: { color: "#94a3b8" },
                            title: { text: "r", font: { color: "#94a3b8" } },
                        },
                        hovertemplate: "%{y} × %{x}: %{z:.3f}<extra></extra>",
                    },
                ]}
                layout={{
                    title: {
                        text: "Correlation Matrix",
                        font: { color: "#f1f5f9", size: 14 },
                        x: 0.02,
                    },
                    xaxis: {
                        color: "#64748b",
                        tickangle: -30,
                        tickfont: { color: "#94a3b8", size: 10 },
                    },
                    yaxis: {
                        color: "#64748b",
                        tickfont: { color: "#94a3b8", size: 10 },
                        autorange: "reversed",
                    },
                    plot_bgcolor: "#0f172a",
                    paper_bgcolor: "transparent",
                    font: { color: "#94a3b8", family: "Inter, sans-serif" },
                    margin: { t: 56, r: 80, b: 80, l: 80 },
                    autosize: true,
                    height: 420,
                }}
                config={{ displayModeBar: false, responsive: true }}
                style={{ width: "100%" }}
                useResizeHandler
            />
        </div>
    );
}
