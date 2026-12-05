const base = "https://prepza.invalid"

export function getAuthReturnPath(
  value: string | string[] | undefined
): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//")
  ) {
    return "/"
  }

  try {
    const url = new URL(value, base)
    // Check the normalized and decoded path as well as the parsed origin.
    const path = decodeURIComponent(url.pathname)
    if (
      url.origin !== base ||
      path.startsWith("//") ||
      path.includes("\\") ||
      [...value, ...path].some(
        (char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127
      )
    ) {
      return "/"
    }
    return url.pathname + url.search + url.hash
  } catch {
    return "/"
  }
}
