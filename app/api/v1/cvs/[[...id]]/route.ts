import type { NextRequest } from "next/server"
import { getApiOrigin } from "@/lib/api-origin"

type Context = { params: Promise<{ id?: string[] }> }

const MAX_BODY_BYTES = 1_000_000

function hasSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin")
  const fetchSite = request.headers.get("sec-fetch-site")
  if (fetchSite === "cross-site") return false
  if (!origin) return fetchSite === "same-origin" || fetchSite === "none"
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

function limitedBody(
  body: ReadableStream<Uint8Array>,
  maxBytes: number
): ReadableStream<Uint8Array> {
  const reader = body.getReader()
  let total = 0
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read()
      if (done) {
        controller.close()
        return
      }
      total += value.byteLength
      if (total > maxBytes) {
        await reader.cancel()
        controller.error(new Error("Request body too large"))
        return
      }
      controller.enqueue(value)
    },
    async cancel(reason) {
      await reader.cancel(reason)
    },
  })
}

// Forward validated CV requests to Prepza-Server without exposing its origin.
async function forward(request: NextRequest, context: Context) {
  if (!hasSameOrigin(request)) {
    return Response.json({ success: false }, { status: 403 })
  }

  let body: BodyInit | undefined
  if (request.method !== "GET" && request.method !== "HEAD") {
    const contentLength = request.headers.get("content-length")
    const hasBody =
      request.body !== null &&
      (contentLength === null || !/^\d+$/.test(contentLength) || Number(contentLength) > 0)

    if (hasBody) {
      const contentType = request.headers.get("content-type")?.split(";")[0].trim()
      if (contentType !== "application/json") {
        return Response.json({ success: false }, { status: 415 })
      }
      if (contentLength) {
        if (!/^\d+$/.test(contentLength)) {
          return Response.json({ success: false }, { status: 400 })
        }
        if (Number(contentLength) > MAX_BODY_BYTES) {
          return Response.json({ success: false }, { status: 413 })
        }
      }
      body = limitedBody(request.body as ReadableStream<Uint8Array>, MAX_BODY_BYTES)
    }
  }

  const { id = [] } = await context.params
  if (id.length > 1 || (id[0] && !/^[a-f\d]{24}$/i.test(id[0]))) {
    return Response.json({ success: false }, { status: 404 })
  }
  const cookie = request.headers.get("cookie")
  if (!cookie) return Response.json({ success: false }, { status: 401 })

  const headers = new Headers({ cookie, accept: "application/json" })
  for (const field of ["origin", "content-type"]) {
    const value = request.headers.get(field)
    if (value) headers.set(field, value)
  }
  const options: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: request.signal,
  }
  if (body) {
    options.body = body
    options.duplex = "half"
  }

  try {
    const path = id.length ? `/api/v1/cvs/${id[0]}` : "/api/v1/cvs"
    const backend = new URL(path, getApiOrigin())
    const upstream = await fetch(backend, options)
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "cache-control": "private, no-store",
        "content-type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === "Request body too large") {
      return Response.json({ success: false }, { status: 413 })
    }
    return Response.json({ success: false }, { status: 502 })
  }
}

export const GET = forward
export const POST = forward
export const PUT = forward
export const DELETE = forward
