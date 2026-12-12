export function getApiOrigin() {
  const url = new URL(process.env.PREPZA_API_URL?.trim() || "http://localhost:5000")
  if (!["http:", "https:"].includes(url.protocol) || url.href !== url.origin + "/") {
    throw new Error("PREPZA_API_URL must be an HTTP or HTTPS origin")
  }
  return url.origin
}
