/** Zips files in the browser. Used by Split PDF and Compress PDF. */
export async function zipPdfs(
  files: { name: string; bytes: Uint8Array }[]
): Promise<Uint8Array> {
  const { zip } = await import("fflate")
  return new Promise((resolve, reject) => {
    zip(
      Object.fromEntries(files.map((file) => [file.name, file.bytes])),
      { level: 0 },
      (error, data) => {
        if (error) reject(error)
        else resolve(data)
      }
    )
  })
}
