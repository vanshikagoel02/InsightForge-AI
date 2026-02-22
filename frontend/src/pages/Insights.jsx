export default function Insights() {
    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white">AI Insights</h1>
                <p className="text-slate-400 mt-1">AI-generated business insights from your data.</p>
            </div>

            <div className="bg-surface-card border border-surface-border rounded-xl p-10 flex flex-col items-center justify-center text-center min-h-64">
                <span className="text-5xl mb-4">🔮</span>
                <p className="text-white font-semibold">No insights generated yet</p>
                <p className="text-slate-400 text-sm mt-1">
                    Upload a dataset and run analysis to see AI-powered insights here.
                </p>
            </div>
        </div>
    );
}
