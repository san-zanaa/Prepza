import type { Language } from "@/types"
import type { CvBlock } from "@/lib/cv-document"

const sectionTags = {
  name: "h1",
  section: "h2",
  entry: "h3",
  lead: "p",
  contact: "p",
  detail: "p",
  paragraph: "p",
  bullet: "p",
  sample: "p",
  subject: "p",
  signoff: "p",
} as const

/** Everything the paper chrome needs — shared by CVs, resumes and letters. */
export type PaperSpec = {
  paperClass: string
  language: Language
  pageNumbers: boolean
}

function blockNode(block: CvBlock) {
  const node = document.createElement(sectionTags[block.kind])
  node.className = `cv-block cv-${block.kind}`
  for (const part of block.parts) {
    if (part.href) {
      const link = document.createElement("a")
      link.href = part.href
      link.target = "_blank"
      link.rel = "noopener noreferrer"
      link.textContent = part.text
      node.append(link)
    } else {
      node.append(part.text)
    }
  }
  if (block.photo) {
    const photo = document.createElement("img")
    photo.src = block.photo
    photo.alt = ""
    const header = document.createElement("header")
    header.className = "cv-paper-header"
    header.append(photo, node)
    return header
  }
  return node
}

function newPaper(spec: PaperSpec) {
  const paper = document.createElement("article")
  paper.className = `cv-paper ${spec.paperClass}`
  paper.lang = spec.language
  const body = document.createElement("div")
  body.className = "cv-paper-content"
  paper.append(body)
  return { paper, body }
}

function splitText(text: string) {
  return typeof Intl.Segmenter === "function"
    ? Array.from(
        new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
          text
        ),
        ({ segment }) => segment
      )
    : Array.from(text)
}

export function paginateDocument(spec: PaperSpec, blocks: CvBlock[]) {
  const measurement = document.createElement("div")
  measurement.className = "cv-measurement"
  measurement.setAttribute("aria-hidden", "true")
  document.body.append(measurement)
  const pages: HTMLElement[] = []
  let page = nextPage()
  let pending: CvBlock[] = []

  function nextPage() {
    const result = newPaper(spec)
    measurement.replaceChildren(result.paper)
    pages.push(result.paper)
    return result
  }

  function fits() {
    const last = page.body.lastElementChild
    return (
      !last ||
      last.getBoundingClientRect().bottom <=
        page.body.getBoundingClientRect().bottom - 1
    )
  }

  function place(block: CvBlock) {
    const nodes = [...pending, block].map(blockNode)
    page.body.append(...nodes)
    if (fits()) return true
    for (const node of nodes) node.remove()
    return false
  }

  function fragment(block: CvBlock) {
    const unicode = splitText(block.parts[0].text)
    const leadingNodes = pending.map(blockNode)
    const node = blockNode(block)
    page.body.append(...leadingNodes, node)

    // Measure with the same typeface, wrapping and margins as the visible page.
    let low = 0
    let high = unicode.length - 1
    while (low < high) {
      const middle = Math.ceil((low + high) / 2)
      node.textContent = unicode.slice(0, middle).join("")
      if (fits()) low = middle
      else high = middle - 1
    }
    if (
      low < Math.min(35, unicode.length - 1) &&
      page.body.childElementCount > leadingNodes.length + 1
    ) {
      for (const item of [...leadingNodes, node]) item.remove()
      return block
    }
    if (!low) throw new Error("Document paragraph does not fit on an empty page")

    const boundary = unicode
      .slice(0, low + 1)
      .findLastIndex((character) => /\s/u.test(character))
    const end = boundary > low * 0.8 ? boundary : low
    node.textContent = unicode.slice(0, end).join("").trimEnd()
    pending = []
    return {
      ...block,
      kind: block.kind === "bullet" ? ("paragraph" as const) : block.kind,
      parts: [{ text: unicode.slice(end).join("").trimStart() }],
    }
  }

  try {
    for (const block of blocks) {
      if (block.keepWithNext) {
        pending.push(block)
        continue
      }
      let remaining = block
      while (!place(remaining)) {
        if (
          remaining.parts.length === 1 &&
          ["paragraph", "bullet"].includes(remaining.kind)
        ) {
          remaining = fragment(remaining)
        } else if (!page.body.childElementCount) {
          throw new Error("Document heading or detail does not fit on an empty page")
        }
        page = nextPage()
      }
      pending = []
    }
    page.body.append(...pending.map(blockNode))
    for (const [index, paper] of pages.entries()) {
      if (spec.pageNumbers) {
        const number = document.createElement("footer")
        number.className = "cv-paper-number"
        number.textContent = new Intl.NumberFormat(
          spec.language === "bn" ? "bn-BD" : "en"
        ).format(index + 1)
        paper.append(number)
      }
    }
    return pages
  } finally {
    measurement.remove()
  }
}
