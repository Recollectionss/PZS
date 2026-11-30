export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5010/api";

const TOKEN_KEY = "accessToken";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export const getToken = () =>
  typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) =>
  localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function parse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const m = (body as { message?: string | string[] }).message;
    throw new ApiError(
      Array.isArray(m) ? m.join(". ") : (m ?? "Помилка"),
      res.status,
    );
  }
  return body as T;
}

/** Plain request; the refresh cookie is sent/received thanks to `credentials: include`. */
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
  return parse<T>(res);
}

/** Exchanges the refresh cookie for a new access token. Returns false if there is no valid session. */
export async function refreshSession(): Promise<boolean> {
  try {
    const { accessToken } = await request<{ accessToken: string }>(
      "/auth/refresh",
      { method: "PUT" },
    );
    setToken(accessToken);
    return true;
  } catch {
    clearToken();
    return false;
  }
}

/** Authorized request: on 401 tries to refresh the token once. */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  try {
    return await request<T>(path, init);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && (await refreshSession())) {
      return request<T>(path, init);
    }
    throw e;
  }
}

type AuthResponse = { accessToken: string; email: string };

export async function signIn(email: string, password: string) {
  const data = await request<AuthResponse>("/auth/sign-in", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.accessToken);
}

export async function signUp(email: string, password: string) {
  const data = await request<AuthResponse>("/auth/sign-up", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.accessToken);
}

export async function logout() {
  await request("/auth/logout", { method: "PATCH" }).catch(() => undefined);
  clearToken();
}

export const googleLoginUrl = `${API_URL}/auth/google/login?client=frontend`;
