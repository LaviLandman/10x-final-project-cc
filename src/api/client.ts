// The one place the app talks to the API server (specs/stage-2.md sections 4.3 and 4.7),
// and the only place that sends the sign-in token (specs/stage-3.md section 4.7).
// Every request goes to /api on the page's own address; Vite forwards it to the API server.

import { getToken, setToken } from './session';

/** How long a request may wait for its answer before the screen shows the error (section 4.7). */
export const REQUEST_TIMEOUT_MS = 10_000;

export const UNREACHABLE_MESSAGE = 'Could not reach the server.';
export const UNREACHABLE_CODE = 'UNREACHABLE';

/**
 * A request that did not succeed. `status` is the HTTP status, or 0 when no answer came
 * (no connection, or nothing within 10 seconds). `unreachable` is true for no answer, every 5xx,
 * a 4xx without the error body of section 4.3, a 2xx whose body is not JSON, empty (other than
 * a 204) or null, and a GET /api/me answer without the fields the app reads (AppContext): the
 * screens then show "Could not reach the server." and never the answer's own text. The one exception is a
 * 503 with the code GOOGLE_UNAVAILABLE, which keeps its message (specs/stage-3.md section 4.7).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }

  get unreachable(): boolean {
    return this.code === UNREACHABLE_CODE;
  }
}

let onSessionEnded: () => void = () => undefined;

/** Called after the server refused the current token and it was deleted (AppContext opens the sign-in screen). */
export function setSessionEndedHandler(handler: () => void): void {
  onSessionEnded = handler;
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

/** The error body of section 4.3: { error: { code, message } }. Anything else is not trusted. */
function readError(data: unknown): { code: string; message: string } | null {
  if (typeof data !== 'object' || data === null || !('error' in data)) return null;
  const error = (data as { error: unknown }).error;
  if (typeof error !== 'object' || error === null) return null;
  const { code, message } = error as { code?: unknown; message?: unknown };
  return typeof code === 'string' && typeof message === 'string' ? { code, message } : null;
}

/**
 * Sends one request and returns the parsed JSON answer (undefined for 204).
 * Throws ApiError for every failure, so callers have a single error type to handle.
 */
export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token !== null) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  let data: unknown = null;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    // Reading the body is part of the wait, so it is inside the 10 seconds too.
    if (response.status !== 204) {
      const text = await response.text();
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          data = null; // Not JSON (for example the proxy's answer when the API server is stopped)
        }
      }
    }
  } catch {
    // No connection, or the 10 seconds ran out (abort)
    throw new ApiError(0, UNREACHABLE_CODE, UNREACHABLE_MESSAGE);
  } finally {
    clearTimeout(timer);
  }

  if (response.ok) {
    if (response.status !== 204 && data === null) {
      throw new ApiError(response.status, UNREACHABLE_CODE, UNREACHABLE_MESSAGE);
    }
    return data as T;
  }
  const error = readError(data);
  if (!error || (response.status >= 500 && error.code !== 'GOOGLE_UNAVAILABLE')) {
    throw new ApiError(response.status, UNREACHABLE_CODE, UNREACHABLE_MESSAGE);
  }
  // A late answer to a request from an older session must not end the current one.
  if (response.status === 401 && error.code === 'INVALID_TOKEN' && token !== null && token === getToken()) {
    setToken(null);
    onSessionEnded();
  }
  throw new ApiError(response.status, error.code, error.message);
}

/** Any failure as an ApiError (a bug in the app's own code also shows the plain message). */
export function asApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError(0, UNREACHABLE_CODE, UNREACHABLE_MESSAGE);
}
