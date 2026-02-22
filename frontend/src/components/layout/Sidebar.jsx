import { NavLink } from "react-router-dom";

const navItems = [
    { path: "/", label: "Home", icon: "🏠" },
    { path: "/dashboard", label: "Dashboard", icon: "📊" },
    { path: "/upload", label: "Upload", icon: "⬆️" },
    { path: "/insights", label: "Insights", icon: "🔮" },
    { path: "/models", label: "Models", icon: "🧠" },
    { path: "/reports", label: "Reports", icon: "📄" },
];

export default function Sidebar() {
    return (
        <aside className="flex flex-col w-64 min-h-screen bg-surface-card border-r border-surface-border">
            {/* Logo */}
            <div className="flex items-center gap-3 px-6 py-6 border-b border-surface-border">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-sm">
                    IF
                </div>
                <div>
                    <h1 className="text-white font-bold text-sm leading-tight">InsightForge</h1>
                    <p className="text-slate-400 text-xs">AI Analytics</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                {navItems.map(({ path, label, icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === "/"}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${isActive
                                ? "bg-primary-600 text-white shadow-lg shadow-primary-600/20"
                                : "text-slate-400 hover:text-white hover:bg-surface-border"
                            }`
                        }
                    >
                        <span className="text-base">{icon}</span>
                        {label}
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-surface-border">
                <p className="text-slate-500 text-xs">Phase 1 — Scaffold</p>
                <p className="text-slate-600 text-xs">v0.1.0</p>
            </div>
        </aside>
    );
}
