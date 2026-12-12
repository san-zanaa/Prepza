// Better Auth uses this URL when it cannot recover the original callback data.
export function GET(request: Request) {
  const error = new URL(request.url).searchParams.get("error")
  const params = new URLSearchParams({ social: "failed" })
  if (error) params.set("error", error)

  return new Response(null, {
    status: 303,
    headers: {
      Location: `/sign-in?${params}`,
      "Cache-Control": "no-store",
    },
  })
}
