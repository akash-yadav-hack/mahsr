const configuredBase = process.env.NEXT_PUBLIC_API_URL?.trim();
const legacyApi = "http://localhost:4000";
const API_BASE_URL =
  configuredBase && configuredBase.length > 0 && configuredBase.replace(/\/$/, "") !== legacyApi
    ? configuredBase.replace(/\/$/, "")
    : ""; // same-origin (Next.js API routes) by default

function friendlyNetworkError(err: unknown): Error {
  if (err instanceof TypeError && /failed to fetch|networkerror|load failed/i.test(err.message)) {
    return new Error(
      API_BASE_URL
        ? `Cannot connect to the server at ${API_BASE_URL}. Make sure the app server is running and try again.`
        : "Cannot connect to the server. Make sure the Next.js app is running (pnpm dev) and try again."
    );
  }
  if (err instanceof Error) return err;
  return new Error("Network error while contacting the server.");
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1${path}`, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch (err) {
    throw friendlyNetworkError(err);
  }

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(errorBody.error ?? `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}