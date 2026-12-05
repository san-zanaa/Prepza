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
  person,
  personDetails,
  right,
  rows,
  serif,
  type CoverLayout,
} from "@/lib/cover-page-layouts"

export const labLayouts: Record<CoverTemplateFor<"lab">, CoverLayout> = {
  lab(draw, content) {
    const slate = "#24413e"
    const border = "#a9c1bb"
    draw.rule(full, slate, 3)
    draw.gap(13)
    draw.text(content.kind, full, { size: 22, bold: true, color: slate })
    draw.gap(16)
    institution(draw, content, full, { size: 33 }, 82)
    draw.gap(24)
    if (content.number) {
      draw.panel(full, { fill: "#eaf0ee", border, padding: 12 }, (column) => {
        draw.text(content.number, column, {
          size: 24,
          bold: true,
          color: slate,
        })
      })
      draw.gap(11)
    }
    draw.text(content.topic, full, { size: 38, bold: true, color: slate })
    draw.gap(13)
    rows(draw, content.course, full)
    draw.gap(28)
    draw.columns(
      full,
      0.5,
      20,
      (left) => {
        draw.rule(left, border, 2)
        draw.gap(11)
        person(draw, content.student, left, slate)
      },
      (right) => {
        draw.rule(right, border, 2)
        draw.gap(11)
        person(draw, content.teacher, right, slate)
      }
    )
    footer(draw, content, full, border)
  },

  engineering(draw, content, hasLogo) {
    const blue = "#194a80"
    const pale = "#edf4fb"
    const border = "#b3c9e0"
    draw.rule(full, blue, 6)
    draw.gap(19)
    if (hasLogo) {
      draw.columns(
        full,
        0.15,
        18,
        (left) => draw.logo(left, 84),
        (right) =>
          institutionText(draw, content, right, { size: 31, color: blue })
      )
    } else {
      institutionText(draw, content, full, { size: 31, color: blue })
    }
    draw.gap(31)
    draw.text(content.kind, full, { ...label, color: blue })
    draw.text(content.topic, full, { size: 36, bold: true })
    draw.gap(13)
    if (content.number || content.course.length) {
      draw.panel(full, { fill: pale, border, padding: 16 }, (column) => {
        draw.text(content.number, column, { size: 22, bold: true, color: blue })
        rows(draw, content.course, column)
      })
      draw.gap(26)
    }
    draw.columns(
      full,
      0.5,
      18,
      (left) =>
        draw.panel(left, { border, padding: 16 }, (column) =>
          person(draw, content.student, column, blue)
        ),
      (right) =>
        draw.panel(right, { border, padding: 16 }, (column) =>
          person(draw, content.teacher, column, blue)
        )
    )
    if (!content.submission.length) return
    draw.gap(22)
    draw.atLeast(pageHeight - margin - 96)
    draw.panel(full, { fill: pale, padding: 10 }, (column) =>
      rows(draw, content.submission, column, { size: 19 })
    )
  },

  scientificMinimal(draw, content) {
    const title = { ...centered, x: 104, width: pageWidth - 208 }
    draw.columns(
      full,
      0.48,
      22,
      (left) => draw.text(content.kind, left, { ...label, color: gray }),
      (column) =>
        draw.text(
          content.number,
          { ...column, align: "right" },
          { ...label, color: gray }
        )
    )
    draw.gap(8)
    draw.rule(full, lightGray)
    draw.gap(65)
    draw.text(content.topic, title, { size: 44, bold: true })
    draw.gap(18)
    rows(draw, content.course, centered, { size: 19, color: gray })
    draw.gap(51)
    draw.columns(
      full,
      0.55,
      32,
      (column) => {
        person(draw, content.student, column)
        draw.gap(17)
        person(draw, content.teacher, column)
      },
      (column) =>
        institution(
          draw,
          content,
          { ...column, align: "right" },
          { size: 28 },
          79
        )
    )
    footer(draw, content, full, lightGray)
  },

  modernTechnical(draw, content, hasLogo) {
    const ink = "#253e52"
    const border = "#b5c3ce"
    const tinted = "#edf2f6"
    if (hasLogo) {
      draw.columns(
        full,
        0.17,
        22,
        (column) => draw.logo(column, 83),
        (column) =>
          institutionText(draw, content, column, { size: 30, color: ink })
      )
    } else {
      institutionText(draw, content, full, { size: 30, color: ink })
    }
    draw.gap(12)
    draw.rule(full, ink, 2)
    draw.gap(28)
    draw.columns(
      full,
      0.37,
      30,
      (column) => {
        if (!content.number && !content.course.length) return
        draw.panel(column, { fill: tinted, border, padding: 14 }, (inset) => {
          draw.text(content.number, inset, { size: 21, bold: true, color: ink })
          rows(draw, content.course, inset, { size: 18 })
        })
      },
      (column) => {
        draw.text(content.kind, column, { ...label, color: ink })
        draw.text(content.topic, column, { size: 40, bold: true })
      }
    )
    draw.gap(37)
    draw.rule(full, border)
    draw.gap(13)
    person(draw, content.student, full, ink)
    draw.gap(17)
    person(draw, content.teacher, right, ink)
    footer(draw, content, full, border)
  },

  elegantNavy(draw, content) {
    const navy = "#223a5c"
    const border = "#a8b6c9"
    const tint = "#f1f4f8"
    draw.rule(centeredRule, navy, 3)
    draw.gap(19)
    institution(
      draw,
      content,
      centered,
      { ...serif, size: 38, color: navy },
      96
    )
    draw.gap(32)
    draw.text(content.kind, centered, { ...label, color: navy })
    draw.gap(11)
    draw.panel(full, { fill: tint, padding: 19 }, (inset) => {
      draw.text(
        content.topic,
        { ...inset, align: "center" },
        { ...serif, size: 41, bold: true, color: navy }
      )
      draw.text(
        content.number,
        { ...inset, align: "center" },
        { size: 22, bold: true, color: navy }
      )
    })
    draw.gap(19)
    rows(draw, content.course, right)
    draw.gap(28)
    draw.panel(full, { border, padding: 17 }, (inset) => {
      draw.columns(
        inset,
        0.5,
        25,
        (left) =>
          person(draw, content.teacher, { ...left, align: "right" }, navy),
        (right) => person(draw, content.student, right, navy)
      )
    })
    footer(draw, content, centered, border)
  },

  greenResearch(draw, content, hasLogo) {
    const green = "#2a513a"
    const line = "#a8bbac"
    const shade = "#eef4ed"
    draw.rect(margin, margin, 5, pageHeight - 2 * margin, green)
    const main = { ...full, x: full.x + 28, width: full.width - 28 }
    draw.text(content.kind, main, { ...label, color: green })
    draw.text(content.topic, main, {
      ...serif,
      size: 45,
      bold: true,
      color: green,
    })
    draw.text(content.number, main, { size: 20, bold: true, color: green })
    draw.gap(27)
    if (hasLogo) {
      draw.columns(
        main,
        0.78,
        22,
        (left) =>
          institutionText(draw, content, left, {
            ...serif,
            size: 32,
            color: green,
          }),
        (right) => draw.logo({ ...right, align: "right" }, 81)
      )
    } else {
      institutionText(draw, content, main, { ...serif, size: 32, color: green })
    }
    draw.gap(18)
    if (content.course.length) {
      draw.panel(main, { fill: shade, padding: 13 }, (inset) =>
        rows(draw, content.course, inset)
      )
      draw.gap(23)
    }
    draw.columns(
      main,
      0.57,
      25,
      (column) => person(draw, content.student, column, green),
      (column) => {
        person(draw, content.teacher, column, green)
        if (content.submission.length) {
          draw.gap(16)
          draw.rule(column, line)
          draw.gap(10)
          rows(draw, content.submission, column, { size: 18 })
        }
      }
    )
  },

  geometricScience(draw, content) {
    const blue = "#254455"
    const muted = "#81a8b3"
    const corner = pageWidth - margin
    draw.polygon(
      [
        [corner - 104, 72],
        [corner - 40, 72],
        [corner - 40, 136],
      ],
      blue
    )
    draw.polygon(
      [
        [corner - 40, 72],
        [corner, 72],
        [corner, 112],
      ],
      muted
    )
    draw.rect(corner - 38, 119, 38, 3, muted)
    const heading = { ...full, width: full.width - 122 }
    institution(draw, content, heading, { size: 33, color: blue }, 76)
    draw.atLeast(161)
    draw.gap(17)
    draw.rule(full, muted, 1.5)
    draw.gap(18)
    draw.columns(
      full,
      0.53,
      29,
      (left) => draw.text(content.kind, left, { ...label, color: blue }),
      (right) =>
        draw.text(
          content.number,
          { ...right, align: "right" },
          { size: 23, bold: true, color: blue }
        )
    )
    draw.gap(8)
    draw.text(content.topic, centered, { size: 41, bold: true, color: blue })
    draw.gap(20)
    if (content.course.length) {
      draw.panel(full, { fill: "#edf3f5", padding: 13 }, (inset) =>
        rows(draw, content.course, { ...inset, align: "center" })
      )
      draw.gap(18)
    }
    draw.columns(
      full,
      0.42,
      30,
      (column) => person(draw, content.teacher, column, blue),
      (column) =>
        person(draw, content.student, { ...column, align: "right" }, blue)
    )
    footer(draw, content, full, muted)
  },

  professionalGray(draw, content, hasLogo) {
    const gray = "#44484d"
    const line = "#aeb2b6"
    if (hasLogo) {
      draw.columns(
        full,
        0.76,
        15,
        (column) =>
          institutionText(draw, content, column, { size: 33, color: gray }),
        (column) => draw.logo({ ...column, align: "right" }, 80)
      )
    } else {
      institutionText(draw, content, full, { size: 33, color: gray })
    }
    draw.gap(16)
    draw.rule(full, gray, 3)
    draw.gap(17)
    draw.text(content.kind, full, { ...label, color: gray })
    draw.text(content.topic, full, { ...serif, size: 42, bold: true })
    draw.gap(17)
    draw.columns(
      full,
      0.61,
      22,
      (left) => rows(draw, content.course, left),
      (right) => {
        const column = { ...right, align: "right" as const }
        draw.text(content.number, column, { ...label, color: gray })
        rows(draw, content.submission, column, { size: 18 })
      }
    )
    draw.gap(33)
    for (const data of [content.student, content.teacher]) {
      draw.panel(full, { fill: "#f1f2f3", padding: 8 }, (inset) =>
        draw.text(data.label, inset, { ...label, color: gray })
      )
      draw.gap(7)
      const inset = { ...full, x: full.x + 9, width: full.width - 18 }
      personDetails(draw, data, inset)
      draw.gap(13)
    }
    draw.gap(9)
    draw.atLeast(pageHeight - margin - 7)
    draw.rule(full, line, 2)
  },

  academicResearch(draw, content) {
    const ink = "#333c44"
    const line = "#b6bfc5"
    const article = { ...centered, x: 106, width: pageWidth - 212 }
    draw.text(content.kind, centered, { ...serif, size: 24, color: ink })
    draw.gap(17)
    draw.text(content.topic, article, { ...serif, size: 49, bold: true })
    draw.text(content.number, article, { ...label, color: ink })
    draw.gap(24)
    draw.rule(centeredRule, line, 1.5)
    draw.gap(16)
    for (const data of [content.student, content.teacher]) {
      draw.text(data.label, article, { size: 18, color: ink })
      personDetails(draw, data, article, true)
      draw.gap(13)
    }
    draw.gap(10)
    rows(draw, content.course, article, { ...serif, size: 20 })
    draw.gap(20)
    draw.atLeast(814)
    draw.rule(centeredRule, line)
    draw.gap(14)
    institution(draw, content, centered, { ...serif, size: 30, color: ink }, 70)
    if (content.submission.length) draw.gap(11)
    rows(draw, content.submission, article, { ...serif, size: 19 })
  },

  premiumTechnical(draw, content) {
    const charcoal = "#293640"
    const light = "#e9eef1"
    const border = "#aab9c2"
    draw.rule(full, charcoal, 5)
    draw.gap(10)
    draw.text(content.kind, right, { size: 21, bold: true, color: charcoal })
    draw.gap(19)
    draw.columns(
      full,
      0.31,
      28,
      (column) => {
        draw.logo(column, 88)
        if (content.number) {
          draw.panel(column, { fill: light, padding: 13 }, (inset) =>
            draw.text(content.number, inset, {
              size: 24,
              bold: true,
              color: charcoal,
            })
          )
        }
      },
      (column) => {
        draw.text(content.topic, column, {
          size: 43,
          bold: true,
          color: charcoal,
        })
        draw.gap(10)
        rows(draw, content.course, column)
      }
    )
    draw.gap(27)
    draw.rule(full, border)
    draw.gap(12)
    institutionText(draw, content, full, { size: 29, color: charcoal })
    draw.gap(18)
    draw.panel(full, { border, padding: 15 }, (inset) =>
      person(draw, content.student, inset, charcoal)
    )
    draw.gap(16)
    draw.columns(
      full,
      0.61,
      25,
      (column) => person(draw, content.teacher, column, charcoal),
      (column) => {
        if (!content.submission.length) return
        draw.rule(column, border, 2)
        draw.gap(9)
        rows(
          draw,
          content.submission,
          { ...column, align: "right" },
          { size: 19 }
        )
      }
    )
  },
}
