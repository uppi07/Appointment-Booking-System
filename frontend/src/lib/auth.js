const KEY = "abs_auth";

export function setAuth(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}
export function getAuth() {
  const raw = localStorage.getItem(KEY);
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export function clearAuth() {
  localStorage.removeItem(KEY);
}
