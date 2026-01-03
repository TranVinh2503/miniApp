import { getApiUrl } from "../config/env";

export type LogoVariant = {
  variantName: string;
  url: string;
};

export type AddEmblemPayload = {
  category: string;
  variant: LogoVariant[];
};

export type AddEmblemResponse = {
  status: string;
  data: AddEmblemPayload;
};

export async function addLogoEmblem(payload: AddEmblemPayload): Promise<AddEmblemResponse> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const res = await fetch(getApiUrl('/api/v1/assets/logo/emblem/add'), {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<AddEmblemResponse>;
}
