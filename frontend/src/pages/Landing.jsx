export default function Landing() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-8 text-center">
            {/* Glow */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-600/20 border border-primary-500/30 text-primary-400 text-xs font-semibold mb-6 uppercase tracking-widest">
                    🔮 AI-Powered Analytics
                </div>

                <h1 className="text-5xl font-extrabold text-white leading-tight mb-4">
                    Welcome to{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-primary-600">
                        InsightForge AI
                    </span>
                </h1>

                <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                    Upload your data. Get automated EDA, ML-powered predictions,
                    and AI-generated business insights — all in one platform.
                </p>

                <div className="flex gap-4 justify-center">
                    <a
                        href="/upload"
                        className="px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-primary-600/30 hover:shadow-primary-500/40"
                    >
                        Get Started →
                    </a>
                    <a
                        href="/dashboard"
                        className="px-6 py-3 rounded-xl bg-surface-card border border-surface-border text-slate-300 hover:text-white hover:border-slate-500 font-semibold text-sm transition-all duration-200"
                    >
                        View Dashboard
                    </a>
                </div>
            </div>
        </div>
    );
}
