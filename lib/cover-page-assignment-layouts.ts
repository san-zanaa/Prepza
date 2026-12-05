import type { CoverTemplateFor } from "@/lib/cover-page"
import {
  centered,
  centeredRule,
  footer,
  full,
  gray,
  institution,
  institutionText,
  label,
  lightGray,
  margin,
  pageHeight,
  pageWidth,
  people,
  person,
  personDetails,
  right,
  rows,
  serif,
  type CoverLayout,
} from "@/lib/cover-page-layouts"

export const assignmentLayouts: Record<
  CoverTemplateFor<"assignment">,
  CoverLayout
> = {
  classic(draw, content) {
    institution(draw, content, centered, { ...serif, size: 41 }, 100)
    draw.gap(55)
    draw.rule(centeredRule, gray, 1.5)
    draw.gap(23)
    draw.text(content.kind, centered, { ...serif, size: 39, bold: true })
    draw.text(content.number, centered, { ...serif, size: 21 })
    draw.text(content.topic, centered, { ...serif, size: 33, bold: true })
    draw.gap(20)
    rows(draw, content.course, centered)
    draw.gap(55)
    people(draw, content)
    footer(draw, content, centered, gray)
  },

  modern(draw, content, hasLogo) {
    const headerStyle = { size: 30 }
    if (hasLogo) {
      draw.columns(
        full,
        0.13,
        16,
        (left) => draw.logo(left, 72),
        (right) => institutionText(draw, content, right, headerStyle)
      )
    } else {
      institutionText(draw, content, full, headerStyle)
    }
    draw.gap(26)
    draw.rule(full, lightGray)
    draw.gap(55)
    draw.text(content.kind, full, { ...label, color: gray })
    draw.text(content.topic, full, { size: 46, bold: true })
    draw.text(content.number, full, { size: 21, color: gray })
    draw.gap(18)
    rows(draw, content.course, full)
    draw.gap(36)
    draw.rule(full, lightGray)
    draw.gap(18)
    person(draw, content.teacher, full)
    draw.gap(17)
    person(draw, content.student, full)
    footer(draw, content, full, lightGray)
  },

  gold(draw, content) {
    const navy = "#1b304d"
    const gold = "#957342"
    const goldText = "#735322"
    const frame = 60
    draw.outline(
      frame,
      frame,
      pageWidth - 2 * frame,
      pageHeight - 2 * frame,
      gold
    )
    draw.outline(
      frame + 6,
      frame + 6,
      pageWidth - 2 * (frame + 6),
      pageHeight - 2 * (frame + 6),
      "#d3c29d"
    )
    const interior = { ...centered, x: 96, width: pageWidth - 192 }
    const center = pageWidth / 2
    draw.polygon(
      [
        [center, 92],
        [center + 8, 100],
        [center, 108],
        [center - 8, 100],
      ],
      gold
    )
    draw.atLeast(126)
    institution(
      draw,
      content,
      interior,
      { ...serif, size: 38, color: navy },
      78
    )
    draw.gap(32)
    draw.rule(centeredRule, gold, 1.5)
    draw.gap(16)
    draw.text(content.kind, interior, {
      ...serif,
      size: 39,
      color: navy,
      bold: true,
    })
    draw.text(content.topic, interior, { ...serif, size: 32, color: navy })
    draw.text(content.number, interior, { ...label, color: goldText })
    draw.gap(15)
    rows(draw, content.course, interior)
    draw.gap(34)
    const pair = { ...interior, align: "center" as const }
    people(draw, content, pair, goldText)
    footer(draw, content, interior, gold)
  },

  geometric(draw, content) {
    const teal = "#166268"
    const navy = "#21364c"
    draw.polygon(
      [
        [72, 72],
        [224, 72],
        [170, 118],
        [72, 118],
      ],
      navy
    )
    draw.polygon(
      [
        [228, 72],
        [283, 72],
        [229, 118],
        [174, 118],
      ],
      "#7cb5b0"
    )
    draw.rect(72, 126, 65, 3, teal)
    draw.atLeast(143)
    institution(draw, content, right, { size: 33, color: navy }, 80)
    draw.gap(28)
    draw.panel(full, { fill: "#edf5f5", padding: 22 }, (column) => {
      draw.text(content.kind, column, { ...label, color: teal })
      draw.text(content.number, column, { size: 22, color: teal, bold: true })
      draw.text(content.topic, column, { size: 37, color: navy, bold: true })
    })
    draw.gap(27)
    draw.columns(
      full,
      0.44,
      34,
      (left) => rows(draw, content.course, left),
      (right) => {
        person(draw, content.student, right, teal)
        draw.gap(22)
        draw.rule(right, "#bed7d6")
        draw.gap(15)
        person(draw, content.teacher, right, teal)
      }
    )
    footer(draw, content, right, teal)
  },

  burgundy(draw, content) {
    const burgundy = "#672638"
    const rose = "#d1b4ba"
    draw.rect(margin, margin, 5, pageHeight - 2 * margin, burgundy)
    const inset = { ...full, x: full.x + 30, width: full.width - 30 }
    institution(
      draw,
      content,
      { ...inset, align: "right" },
      { ...serif, size: 31, color: burgundy },
      80
    )
    draw.gap(34)
    draw.text(content.kind, inset, { ...label, color: burgundy })
    draw.text(content.topic, inset, {
      ...serif,
      size: 46,
      bold: true,
      color: burgundy,
    })
    draw.text(content.number, inset, { size: 20, color: burgundy })
    draw.gap(16)
    rows(draw, content.course, inset)
    draw.gap(29)
    for (const data of [content.teacher, content.student]) {
      draw.rule(inset, rose)
      draw.gap(12)
      draw.columns(
        inset,
        0.28,
        26,
        (left) => draw.text(data.label, left, { ...label, color: burgundy }),
        (right) => personDetails(draw, data, right, true)
      )
      draw.gap(12)
    }
    footer(draw, content, inset, rose)
  },

  editorial(draw, content) {
    const warmInk = "#544232"
    const sand = "#f5efe7"
    const clay = "#a57858"
    draw.panel(full, { fill: sand, padding: 24 }, (column) => {
      draw.text(content.kind, column, { ...label, color: warmInk })
      draw.gap(14)
      draw.text(content.topic, column, {
        ...serif,
        size: 52,
        bold: true,
        color: warmInk,
      })
      draw.text(content.number, column, { size: 20, color: warmInk })
    })
    draw.gap(27)
    draw.columns(
      full,
      0.57,
      26,
      (left) =>
        institution(
          draw,
          content,
          left,
          { ...serif, size: 31, color: warmInk },
          72
        ),
      (column) => rows(draw, content.course, { ...column, align: "right" })
    )
    draw.gap(30)
    draw.rule(full, clay, 1.5)
    draw.gap(17)
    people(draw, content, full, warmInk)
    footer(draw, content, full, clay)
  },

  royalNavy(draw, content, hasLogo) {
    const navy = "#203758"
    const line = "#9fadc1"
    if (hasLogo) {
      draw.columns(
        full,
        0.78,
        24,
        (column) =>
          institutionText(draw, content, column, {
            ...serif,
            size: 38,
            color: navy,
          }),
        (column) => draw.logo({ ...column, align: "right" }, 86)
      )
    } else {
      institutionText(draw, content, full, { ...serif, size: 38, color: navy })
    }
    draw.gap(22)
    draw.rule(full, navy, 4)
    draw.gap(5)
    draw.rule(full, line)
    draw.gap(31)
    draw.columns(
      full,
      0.32,
      32,
      (column) => {
        draw.text(content.kind, column, { ...label, color: navy })
        draw.text(content.number, column, { size: 22, ...serif })
        draw.gap(21)
        rows(draw, content.course, column)
        if (content.submission.length) {
          draw.gap(17)
          draw.rule(column, line)
          draw.gap(11)
          rows(draw, content.submission, column, { size: 19 })
        }
      },
      (column) => {
        draw.text(content.topic, column, {
          ...serif,
          size: 44,
          bold: true,
          color: navy,
        })
        draw.gap(24)
        person(draw, content.teacher, column, navy)
        draw.gap(19)
        person(draw, content.student, column, navy)
      }
    )
    draw.gap(20)
    draw.atLeast(pageHeight - margin - 10)
    draw.rule(full, navy, 2)
  },

  minimalBeige(draw, content) {
    const ink = "#514438"
    const beige = "#f5f0e7"
    const line = "#c7b69e"
    const focus = { ...centered, x: 121, width: pageWidth - 242 }
    draw.text(content.kind, centered, { ...label, color: ink })
    draw.gap(17)
    draw.text(content.topic, focus, {
      ...serif,
      size: 43,
      bold: true,
      color: ink,
    })
    draw.text(content.number, focus, { size: 20 })
    draw.gap(23)
    draw.rule(centeredRule, line)
    draw.gap(20)
    draw.logo(centered, 70)
    institutionText(draw, content, centered, { size: 30, color: ink })
    draw.gap(15)
    rows(draw, content.course, centered)
    draw.gap(27)
    draw.panel(focus, { fill: beige, padding: 17 }, (column) => {
      person(draw, content.student, column, ink)
      draw.gap(12)
      draw.rule(centeredRule, line)
      draw.gap(12)
      person(draw, content.teacher, column, ink)
    })
    footer(draw, content, focus, line)
  },

  corporateBlue(draw, content, hasLogo) {
    const blue = "#1e476c"
    const light = "#edf4fa"
    const line = "#b5c9da"
    draw.rule(full, blue, 8)
    draw.gap(11)
    if (hasLogo) {
      draw.columns(
        full,
        0.18,
        19,
        (column) => draw.logo(column, 74),
        (column) =>
          institutionText(
            draw,
            content,
            { ...column, align: "right" },
            { size: 32, color: blue }
          )
      )
    } else {
      institutionText(draw, content, right, { size: 32, color: blue })
    }
    draw.gap(28)
    draw.text(content.kind, full, { ...label, color: blue })
    draw.text(content.topic, full, { size: 39, bold: true, color: blue })
    draw.gap(17)
    if (content.course.length || content.number) {
      draw.panel(full, { fill: light, padding: 14 }, (column) => {
        if (content.number) {
          draw.columns(
            column,
            0.34,
            20,
            (left) =>
              draw.text(content.number, left, { ...label, color: blue }),
            (right) => rows(draw, content.course, right)
          )
        } else {
          rows(draw, content.course, column)
        }
      })
      draw.gap(25)
    }
    draw.columns(
      full,
      0.62,
      27,
      (left) => {
        draw.rule(left, line, 2)
        draw.gap(12)
        person(draw, content.student, left, blue)
      },
      (right) => {
        draw.rule(right, line, 2)
        draw.gap(12)
        person(draw, content.teacher, right, blue)
      }
    )
    footer(draw, content, right, line)
  },

  premiumMonochrome(draw, content, hasLogo) {
    const black = "#181818"
    const divider = "#777777"
    draw.text(content.kind, full, { size: 24, bold: true, color: black })
    draw.gap(7)
    draw.rule(full, black, 5)
    draw.gap(15)
    const title = (column: typeof full) => {
      draw.text(content.topic, column, {
        ...serif,
        size: 47,
        bold: true,
        color: black,
      })
      draw.text(content.number, column, { size: 21 })
    }
    if (hasLogo) {
      draw.columns(full, 0.82, 24, title, (column) =>
        draw.logo({ ...column, align: "right" }, 91)
      )
    } else {
      title(full)
    }
    draw.gap(10)
    draw.rule(full, black, 5)
    draw.gap(24)
    draw.columns(
      full,
      0.52,
      36,
      (left) => {
        institutionText(draw, content, left, {
          ...serif,
          size: 29,
          color: black,
        })
        draw.gap(18)
        rows(draw, content.course, left)
      },
      (column) => {
        const details = { ...column, align: "right" as const }
        person(draw, content.teacher, details, black)
        draw.gap(16)
        draw.rule(details, divider)
        draw.gap(12)
        person(draw, content.student, details, black)
      }
    )
    if (content.submission.length) {
      draw.gap(22)
      draw.atLeast(pageHeight - margin - 76)
      rows(draw, content.submission, centered, { ...serif, size: 20 })
    }
  },
}
