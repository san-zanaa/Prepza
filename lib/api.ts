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
  const origin = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  let url: URL
  try {
    const base = new URL(origin)
    if (!["http:", "https:"].includes(base.protocol) || base.href !== base.origin + "/") {
      throw new Error("Expected an HTTP(S) origin")
    }
    url = new URL(path, base)
  } catch {
    return {
      success: false,
      status: null,
      code: "configuration",
      message: "NEXT_PUBLIC_API_URL must be an HTTP or HTTPS origin",
      errors: [],
    }
  }
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }

  let response: Response
  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      credentials: "include",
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
