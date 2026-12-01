import Constants from "expo-constants";
import { Platform } from "react-native";

function resolveApiBase() {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");

  // Prefer explicit env URL. With `adb reverse tcp:4100 tcp:4100`, localhost on
  // Android/Memu reaches the host machine — same path Expo uses for Metro.
  if (envUrl) {
    if (Platform.OS === "web" || !/localhost|127\.0\.0\.1/.test(envUrl)) {
      return envUrl;
    }
    // Native + localhost env: only trust it when Metro is also on loopback (adb reverse).
    const hostUri = String(Constants.expoConfig?.hostUri || Constants.linkingUri || "");
    if (/localhost|127\.0\.0\.1/.test(hostUri)) {
      return envUrl;
    }
  }

  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.linkingUri ||
    "";

  const host = String(hostUri)
    .replace(/^exp:\/\//, "")
    .replace(/^https?:\/\//, "")
    .split(":")[0];

  // Expo opened via 127.0.0.1 / localhost → use adb-reverse localhost API
  if (Platform.OS !== "web" && (host === "localhost" || host === "127.0.0.1")) {
    return "http://127.0.0.1:4100";
  }

  if (host && host !== "localhost" && host !== "127.0.0.1") {
    return `http://${host}:4100`;
  }

  // Android Studio AVD default bridge to host machine
  if (Platform.OS === "android") return "http://10.0.2.2:4100";
  return "http://localhost:4100";
}

export const API_BASE = resolveApiBase();

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Network request failed. API is ${API_BASE}. On Memu/emulator use your PC IP (not localhost), and keep the backend running.`
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(
      typeof data.error === "string" ? data.error : `Request failed (${res.status})`
    ) as Error & {
      status?: string;
      data?: unknown;
    };
    error.status = data.status;
    error.data = data;
    throw error;
  }
  return data as T;
}

export async function trackEvent(
  eventType: string,
  schoolId?: string | null,
  payload?: Record<string, unknown>
) {
  try {
    await api("/api/analytics/events", {
      method: "POST",
      body: JSON.stringify({ eventType, schoolId: schoolId || undefined, payload }),
    });
  } catch {
    // analytics should never block UX
  }
}
