import type { NextRequest } from "next/server"
import { getApiOrigin } from "@/lib/api-origin"

type Context = { params: Promise<{ id?: string[] }> }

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

// Forward validated CV requests to Prepza-Server without exposing its origin.
async function forward(request: NextRequest, context: Context) {
  if (!hasSameOrigin(request)) {
    return Response.json({ success: false }, { status: 403 })
  }
  if (request.method !== "GET") {
    const contentType = request.headers.get("content-type")?.split(";")[0].trim()
    if (contentType !== "application/json") {
      return Response.json({ success: false }, { status: 415 })
    }
    const contentLength = request.headers.get("content-length")
    if (contentLength) {
      if (!/^\d+$/.test(contentLength)) {
        return Response.json({ success: false }, { status: 400 })
      }
      if (Number(contentLength) > 1_000_000) {
        return Response.json({ success: false }, { status: 413 })
      }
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
  if (request.body) {
    options.body = request.body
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
  } catch {
    return Response.json({ success: false }, { status: 502 })
  }
}

export const GET = forward
export const POST = forward
export const PUT = forward
export const DELETE = forward
