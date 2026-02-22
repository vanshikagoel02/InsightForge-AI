import axios from "axios";

// ── Axios instance ──────────────────────────────────────────────────────────
const api = axios.create({
    baseURL: "http://localhost:8000/api",
    timeout: 120000, // 120 s — ML training may take longer than uploads
});

// ── Request interceptor ─────────────────────────────────────────────────────
api.interceptors.request.use((config) => config);

// ── Response interceptor: normalise errors ──────────────────────────────────
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const detail = error?.response?.data?.detail;
        const message =
            (typeof detail === "object" ? detail?.error : detail) ||
            error?.message ||
            "An unknown error occurred.";
        return Promise.reject(new Error(message));
    }
);

// ── API methods ─────────────────────────────────────────────────────────────

/**
 * Upload a CSV or XLSX file and receive an EDA summary + dataset_id.
 * @param {File} file
 * @returns {Promise<object>} EDA summary JSON (includes dataset_id)
 */
export async function uploadDataset(file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
}

/**
 * Train the best AutoML model on a previously uploaded dataset.
 * @param {string} datasetId     — UUID returned by /api/upload
 * @param {string} targetColumn  — name of the target column to predict
 * @returns {Promise<object>} ML result (problem_type, best_model, metrics, feature_importance)
 */
export async function trainModel(datasetId, targetColumn) {
    const response = await api.post("/train-model", {
        dataset_id: datasetId,
        target_column: targetColumn,
    });
    return response.data;
}

export default api;
