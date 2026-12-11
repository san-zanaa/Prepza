export interface ApiResponse<T> {
  success: true
  message: string
  data: T
}

export interface ApiError {
  success: false
  status: number | null
  code: "unauthorized" | "http" | "invalid-response" | "network" | "configuration"
  message: string
  errors: string[]
}

export type ApiResult<T> = ApiResponse<T> | ApiError

interface ApiOptions {
  method?: "GET" | "POST" | "PATCH"
  query?: Record<string, string | number | undefined>
  body?: unknown
}

export async function apiFetch<T>(path: `/api/${string}`, options: ApiOptions = {}): Promise<ApiResult<T>> {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined) query.set(key, String(value))
  }
  const requestUrl = query.size > 0 ? `${path}?${query}` : path

  let response: Response
  try {
    response = await fetch(requestUrl, {
      method: options.method ?? "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: options.body === undefined
        ? { Accept: "application/json" }
        : { Accept: "application/json", "Content-Type": "application/json" },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    return { success: false, status: null, code: "network", message: "Could not reach Prepza-Server", errors: [] }
  }

  const payload: unknown = await response.json().catch(() => null)
  const envelope = typeof payload === "object" && payload !== null
    ? payload as Record<string, unknown>
    : null
  const message = typeof envelope?.message === "string" ? envelope.message : undefined

  if (response.ok && envelope?.success === true && message !== undefined && "data" in envelope) {
    return { success: true, message, data: envelope.data as T }
  }

  return {
    success: false,
    status: response.status,
    code: response.status === 401 ? "unauthorized" : response.ok ? "invalid-response" : "http",
    message: message ?? (response.status === 401 ? "Sign-in required" : `Unexpected API response (HTTP ${response.status})`),
    errors: Array.isArray(envelope?.errors)
      ? envelope.errors.filter((error): error is string => typeof error === "string")
      : [],
  }
}
