/** Import DOCX into a restricted HTML document: never execute document content or fetch external resources. */
export async function readWordDocument(file: File): Promise<string> {
  const bytes = await file.arrayBuffer()
  const signature = new Uint8Array(bytes, 0, Math.min(4, bytes.byteLength))
  if (signature.length < 4 || signature[0] !== 0x50 || signature[1] !== 0x4b) throw new Error("Invalid DOCX")
  const mammoth = await import("mammoth/mammoth.browser")
  const result = await mammoth.convertToHtml({ arrayBuffer: bytes })
  const parsed = new DOMParser().parseFromString(result.value, "text/html")
  const allowed = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "STRONG", "EM", "B", "I", "U", "S", "SUP", "SUB", "BR", "UL", "OL", "LI", "TABLE", "TBODY", "THEAD", "TR", "TH", "TD", "IMG", "A"])
  function clean(node: Node): Node {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent ?? "")
    const element = node as Element
    if (element.tagName === "IMG") {
      const src = element.getAttribute("src") ?? ""
      if (!/^data:image\/(png|jpeg|gif|webp);base64,/i.test(src)) return document.createTextNode("")
      const image = document.createElement("img")
      image.src = src
      image.alt = element.getAttribute("alt") ?? ""
      return image
    }
    const wrapper = allowed.has(element.tagName) ? document.createElement(element.tagName.toLowerCase()) : document.createDocumentFragment()
    if (element.tagName === "TD" || element.tagName === "TH") {
      for (const attr of ["colspan", "rowspan"]) {
        const value = element.getAttribute(attr)
        if (value && /^\d{1,3}$/.test(value) && wrapper instanceof Element) wrapper.setAttribute(attr, value)
      }
    }
    for (const child of Array.from(element.childNodes)) wrapper.appendChild(clean(child))
    return wrapper
  }
  const container = document.createElement("div")
  for (const child of Array.from(parsed.body.childNodes)) container.appendChild(clean(child))
  return container.innerHTML
}

export function previewDocument(html: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:white;color:#111;font-family:Arial,sans-serif}body{box-sizing:border-box;width:794px;padding:48px;line-height:1.5;overflow-wrap:anywhere}h1,h2,h3,h4,h5,h6{line-height:1.2}table{border-collapse:collapse;max-width:100%}td,th{border:1px solid #999;padding:5px;vertical-align:top}img{max-width:100%;height:auto}</style></head><body>${html}</body></html>`
}

/** Render the restricted preview into A4 page images and embed them in a real PDF. */
export async function wordPreviewToPdf(frame: HTMLIFrameElement): Promise<Uint8Array> {
  const doc = frame.contentDocument
  if (!doc?.body) throw new Error("Preview unavailable")
  await doc.fonts.ready
  await Promise.all(Array.from(doc.images).map(image => image.decode()))
  const height = Math.max(doc.body.scrollHeight, 1)
  const pageHeight = 1122
  if (height > pageHeight * 100) throw new Error("Document too long")
  const [{ default: html2canvas }, { PDFDocument }] = await Promise.all([import("html2canvas"), import("pdf-lib")])
  const pdf = await PDFDocument.create()
  for (let top = 0; top < height; top += pageHeight) {
    const canvas = await html2canvas(doc.body, { backgroundColor: "#ffffff", width: 794, height: pageHeight, x: 0, y: top, windowWidth: 794, windowHeight: pageHeight, scale: 1.5, logging: false, useCORS: false })
    try {
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Canvas encoding failed")), "image/png"))
      const image = await pdf.embedPng(await blob.arrayBuffer())
      const page = pdf.addPage([595.28, 841.89])
      page.drawImage(image, { x: 0, y: 0, width: 595.28, height: 841.89 })
    } finally { canvas.width = 0; canvas.height = 0 }
  }
  return pdf.save()
}
