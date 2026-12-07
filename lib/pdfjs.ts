/**
 * Shared PDF.js loader for every tool that needs to read or render PDFs.
 *
 * Import `getPdfjs()` instead of importing `pdfjs-dist` directly so the
 * library is loaded once and always configured with the bundled worker.
 * The module is safe to import from client components only.
 */

let pdfjsModule: Promise<typeof import("pdfjs-dist")> | null = null

/** Imports PDF.js once and points it at its worker bundle. */
export function getPdfjs(): Promise<typeof import("pdfjs-dist")> {
  if (!pdfjsModule) {
    pdfjsModule = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString()
      return pdfjs
    })
  }
  return pdfjsModule
}

/**
 * Reads the page count of a PDF and validates that it can be opened.
 * Rejects when the file is corrupt, password-protected or not a PDF.
 * The input buffer is copied because PDF.js transfers it to its worker.
 */
export async function readPdfPageCount(bytes: Uint8Array): Promise<number> {
  const pdfjs = await getPdfjs()
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(bytes),
  })
  try {
    const document = await loadingTask.promise
    return document.numPages
  } finally {
    // PDFDocumentProxy has no destroy() in PDF.js v6 — the loading task
    // owns the worker and document lifecycle.
    await loadingTask.destroy()
  }
}
