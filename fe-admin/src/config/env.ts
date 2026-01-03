export const isDev = import.meta.env.DEV;
export const isProd = import.meta.env.PROD;

declare global {
  interface Window { __APP_CONFIG__?: { BASE_URL?: string } }
}

const runtimeBase = typeof window !== 'undefined' ? window.__APP_CONFIG__?.BASE_URL : undefined;
const rawBase = (runtimeBase ?? (import.meta.env.VITE_BASE_URL as string | undefined));
export const baseUrl = (rawBase ?? "").replace(/\/+$/, "");

export const appName = (import.meta.env.VITE_APP_NAME as string | undefined) ?? "ADG MiniApp Admin Portal";

export function getApiUrl(path: string = ""): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${baseUrl}${p}`;
}
