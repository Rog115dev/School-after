function resolveApiBase() {
  const fromEnv = (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  // Vite `npm run dev`: same-origin so `/api` hits the proxy in vite.config.ts.
  if (import.meta.env.DEV) return "";

  // Static build without env: assume API on same host, port 4100.
  if (typeof window !== "undefined") {
    const { protocol, hostname } = window.location;
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return `${protocol}//${hostname}:4100`;
    }
    return `${protocol}//${hostname}:4100`;
  }
  return "";
}

const API_BASE = resolveApiBase();

export function getToken() {
  return localStorage.getItem("outschool_admin_token");
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function uploadVideo(file: File) {
  const body = new FormData();
  body.append("video", file);
  const headers = new Headers();
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}/api/content/uploads/video`, {
    method: "POST",
    headers,
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Upload failed (${res.status})`);
  }
  return data as { url: string; fileName: string; size: number };
}

export async function uploadPdf(file: File) {
  const body = new FormData();
  body.append("pdf", file);
  const headers = new Headers();
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}/api/content/uploads/pdf`, {
    method: "POST",
    headers,
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Upload failed (${res.status})`);
  }
  return data as { url: string; fileName: string; size: number };
}

export { API_BASE };
