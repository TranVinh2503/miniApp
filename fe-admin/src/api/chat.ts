import { getApiUrl } from "../config/env";

export type PromptSettings = {
  prompt: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const res = await fetch(getApiUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.headers || {}),
      Authorization: token ? `Bearer ${token}` : "",
      'ngrok-skip-browser-warning': 'true',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export function getLogoPromptSettings() {
  return request<PromptSettings>("/api/v1/chat/logo/promptSettings", { method: "GET" });
}

export function updateLogoPromptSettings(payload: PromptSettings) {
  return request<PromptSettings>("/api/v1/chat/logo/promptSettings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function resetLogoPrompt() {
  return request<{ status: string; prompt: string }>("/api/v1/chat/logo/promptReset", {
    method: "POST",
  });
}
