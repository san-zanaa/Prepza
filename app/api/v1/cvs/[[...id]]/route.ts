import type { NextRequest } from "next/server"

type Context = { params: Promise<{ id?: string[] }> }

// Fallback for deployments that have not enabled the general /api/v1 rewrite.
async function forward(request: NextRequest, context: Context) {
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
    const backend = new URL(
      path,
      process.env.PREPZA_API_URL ?? "http://localhost:5000"
    )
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
