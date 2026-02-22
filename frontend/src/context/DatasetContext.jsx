/**
 * DatasetContext — InsightForge AI
 *
 * Global store for the active EDA dataset result.
 * Persists to localStorage so a page refresh never loses the data.
 *
 * Usage anywhere in the tree:
 *   const { dataset, setDataset, clearDataset } = useDataset();
 */

import { createContext, useContext, useState, useEffect } from "react";

const STORAGE_KEY = "insightforge_dataset";

// ── Context ───────────────────────────────────────────────────────────────────
const DatasetContext = createContext(null);

// ── Provider ──────────────────────────────────────────────────────────────────
export function DatasetProvider({ children }) {
    // Initialise from localStorage on first mount only
    const [dataset, _setDataset] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            // Corrupted JSON — start fresh
            localStorage.removeItem(STORAGE_KEY);
            return null;
        }
    });

    // Sync to localStorage whenever dataset changes (skip null to avoid thrash)
    useEffect(() => {
        if (dataset == null) {
            localStorage.removeItem(STORAGE_KEY);
        } else {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
            } catch {
                // Storage quota exceeded — silently skip persistence
            }
        }
    }, [dataset]);

    /** Store a new EDA result. Accepted shape: { data, filename } */
    const setDataset = (payload) => _setDataset(payload);

    /** Wipe both state and localStorage */
    const clearDataset = () => _setDataset(null);

    return (
        <DatasetContext.Provider value={{ dataset, setDataset, clearDataset }}>
            {children}
        </DatasetContext.Provider>
    );
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export function useDataset() {
    const ctx = useContext(DatasetContext);
    if (!ctx) {
        throw new Error("useDataset must be used inside <DatasetProvider>");
    }
    return ctx;
}
