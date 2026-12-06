// Single place for the backend address. Set VITE_API_BASE_URL in .env (must end with /api).
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

// The backend returns uploaded file paths like "/media/profile_pictures/x.png".
export const mediaUrl = (path) => {
  if (!path) return null;
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};
