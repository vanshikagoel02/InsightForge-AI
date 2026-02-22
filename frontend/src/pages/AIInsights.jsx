/**
 * AIInsights — Coming Soon placeholder page
 */
export default function AIInsights() {
    return (
        <div className="p-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">AI Insights</h1>
                <p className="text-slate-400 mt-1">
                    Intelligent natural language explanations for your data.
                </p>
            </div>

            {/* Coming Soon card */}
            <div className="bg-surface-card border border-surface-border rounded-2xl p-12
                            flex flex-col items-center justify-center text-center">

                {/* Animated icon */}
                <div className="relative mb-6">
                    <span className="text-7xl">🔮</span>
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full
                                         rounded-full bg-primary-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-primary-500" />
                    </span>
                </div>

                <h2 className="text-2xl font-bold text-white mb-3">Coming Soon</h2>

                <p className="text-slate-400 max-w-lg leading-relaxed">
                    We are building an <span className="text-white font-medium">AI-powered explanation engine
                    </span> that will generate natural language insights for your dataset and trained
                    models — summarizing patterns, anomalies, and key findings in plain English.
                </p>

                <div className="mt-8 flex flex-wrap gap-3 justify-center">
                    {[
                        { icon: "💬", label: "Natural Language Summaries" },
                        { icon: "🔍", label: "Anomaly Explanations" },
                        { icon: "📈", label: "Model Interpretation" },
                        { icon: "🎯", label: "Actionable Recommendations" },
                    ].map(({ icon, label }) => (
                        <div
                            key={label}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl
                                       bg-surface border border-surface-border
                                       text-slate-400 text-sm"
                        >
                            <span>{icon}</span>
                            <span>{label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
