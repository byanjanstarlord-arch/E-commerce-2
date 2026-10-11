import type { Profile } from "@/types/commerce";

type Session = { csrfToken: string; profile: Profile | null };
let ready: Promise<Session> | null = null;
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
function messages(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(messages);
  if (value && typeof value === "object") return Object.values(value).flatMap(messages);
  return [];
}
export async function session(refresh = false): Promise<Session> {
  if (refresh || !ready) {
    ready = fetch("/api/v1/csrf/", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        if (!response.ok)
          throw new ApiError("The studio service is unavailable. Please retry.", response.status);
        return response.json() as Promise<Session>;
      })
      .catch((error) => {
        ready = null;
        throw error;
      });
  }
  return ready;
}
export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const initialized = await session();
  const token = method === "GET" ? initialized.csrfToken : (await session(true)).csrfToken;
  const response = await fetch(`/api/v1/${path}`, {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", "X-CSRFToken": token },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result: unknown = await response.json();
  if (!response.ok) {
    const error = result as { error?: { details?: unknown } };
    throw new ApiError(
      messages(error.error?.details ?? result).join(" ") || "Something went wrong. Please retry.",
      response.status,
    );
  }
  return result as T;
}
