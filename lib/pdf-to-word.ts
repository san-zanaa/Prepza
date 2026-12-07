import type { PDFDocumentProxy } from "pdfjs-dist"

type Fragment = { text: string; font: string; size: number; x: number; y: number; width: number; end: boolean }
type Line = { fragments: Fragment[]; size: number }
export class NoExtractableTextError extends Error {}

/** Extract text in PDF.js reading order. PDF structure and formatting are inherently approximate. */
export async function pdfToWord(pdf: PDFDocumentProxy, onProgress: (page: number) => void): Promise<{ blob: Blob; emptyPages: number }> {
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import("docx")
  const pages: Line[][] = []
  const sizes: number[] = []
  let emptyPages = 0
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    onProgress(pageNumber)
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    const lines: Line[] = []
    let current: Fragment[] = []
    const flush = () => {
      if (current.some(fragment => fragment.text.trim())) {
        const size = Math.max(...current.map(fragment => fragment.size))
        lines.push({ fragments: current, size })
      }
      current = []
    }
    for (const item of content.items) {
      if (!("str" in item)) continue
      const fragment: Fragment = { text: item.str, font: item.fontName, size: Math.max(Math.hypot(item.transform[2], item.transform[3]), 1), x: item.transform[4], y: item.transform[5], width: item.width, end: item.hasEOL }
      if (current.length && Math.abs(current[current.length - 1].y - fragment.y) > Math.max(2, fragment.size * 0.4)) flush()
      current.push(fragment)
      if (fragment.text.trim()) sizes.push(fragment.size)
      if (fragment.end) flush()
    }
    flush()
    if (!lines.length) emptyPages++
    pages.push(lines)
    page.cleanup()
  }
  if (emptyPages === pdf.numPages) throw new NoExtractableTextError()
  sizes.sort((a, b) => a - b)
  const normalSize = sizes[Math.floor(sizes.length / 2)] || 12
  const paragraphs: InstanceType<typeof Paragraph>[] = []
  pages.forEach((lines, pageIndex) => {
    if (!lines.length) { paragraphs.push(new Paragraph({ text: "", pageBreakBefore: pageIndex > 0 })); return }
    lines.forEach((line, lineIndex) => {
      const children: InstanceType<typeof TextRun>[] = []
      line.fragments.forEach((fragment, index) => {
        const previous = line.fragments[index - 1]
        const gap = previous ? fragment.x - previous.x - previous.width : 0
        const prefix = previous && gap > Math.max(1, fragment.size * 0.18) && !previous.text.endsWith(" ") && !fragment.text.startsWith(" ") ? " " : ""
        children.push(new TextRun({ text: prefix + fragment.text, bold: /bold/i.test(fragment.font), italics: /italic|oblique/i.test(fragment.font) }))
      })
      const isHeading = line.size > normalSize * 1.35 && line.fragments.map(part => part.text).join("").trim().length < 120
      paragraphs.push(new Paragraph({ children, pageBreakBefore: pageIndex > 0 && lineIndex === 0, ...(isHeading ? { heading: HeadingLevel.HEADING_1 } : {}) }))
    })
  })
  const document = new Document({ sections: [{ children: paragraphs }] })
  return { blob: await Packer.toBlob(document), emptyPages }
}
