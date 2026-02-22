import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import AIInsights from "./pages/AIInsights";
import MLModels from "./pages/MLModels";
import Reports from "./pages/Reports";

function App() {
    return (
        <div className="flex h-full min-h-screen bg-surface">
            <Sidebar />
            <main className="flex-1 overflow-auto">
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/upload" element={<Upload />} />
                    <Route path="/insights" element={<AIInsights />} />
                    <Route path="/models" element={<MLModels />} />
                    <Route path="/reports" element={<Reports />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;
