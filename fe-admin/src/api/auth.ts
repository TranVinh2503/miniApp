import { getApiUrl } from "../config/env";

export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginSuccess = {
  access_token: string;
};

export type LoginError = {
  message: string;
};

export async function login(payload: LoginRequest): Promise<LoginSuccess> {
  const res = await fetch(getApiUrl("/auth/login"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      'ngrok-skip-browser-warning': 'true',
    },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    const raw = (await res.json()) as any;
    // Chuẩn hoá: BE có thể trả { access_token } hoặc { token, tokenType, expiresIn }
    const token: string | undefined = raw?.access_token ?? raw?.token;
    if (!token) {
      throw new Error("Login response missing token");
    }
    return { access_token: token };
  }

  // try parse error body
  let message = `HTTP ${res.status}`;
  try {
    const err = (await res.json()) as LoginError;
    if (err?.message) message = err.message;
  } catch {
    // ignore
  }
  throw new Error(message);
}

export async function logout(token: string): Promise<{ message: string }> {
  const res = await fetch(getApiUrl("/auth/logout"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      'ngrok-skip-browser-warning': 'true',
    },
  });
  // Logout không quá nghiêm ngặt: nếu BE trả message thì dùng, nếu không thì trả mặc định
  try {
    const data = (await res.json()) as { message?: string };
    return { message: data.message ?? "Goodbye!" };
  } catch {
    return { message: "Goodbye!" };
  }
}
