import assert from "node:assert/strict"
import test from "node:test"

import {
  categories,
  styles,
  type Category,
  type EmailValues,
} from "../data/email-generator/schema.ts"
import {
  formatEmailForCopy,
  gmailCompose,
} from "../lib/email-generator/delivery.ts"
import { generateEmail } from "../lib/email-generator/templates.ts"
import {
  parseDate,
  validateEmail,
  validRecipient,
} from "../lib/email-generator/validation.ts"

const values: Record<Category, EmailValues> = {
  job: {
    organization: "Example Studio",
    position: "Frontend Developer",
    skills: "TypeScript and responsive CSS",
  },
  internship: {
    organization: "Example Studio",
    position: "Software Development",
    skills: "Python and Git",
  },
  leave: {
    organization: "Example Institute",
    leaveType: "personal",
    start: "2027-04-12",
    end: "2027-04-14",
  },
  extension: {
    course: "Data Structures",
    assignment: "Tree Analysis",
    requested: "2027-04-14",
  },
}

for (const category of categories) {
  for (const style of styles) {
    test(`${category} · ${style} produces a complete draft using only supplied facts`, () => {
      assert.deepEqual(validateEmail(category, values[category]), {})
      const draft = generateEmail(category, style, values[category])
      assert.ok(draft.subject.trim())
      assert.ok(draft.body.split("\n\n").length >= 4)
      assert.ok(!draft.body.includes("undefined"))
      assert.ok(
        !draft.body.includes("CV") && !draft.body.includes("জীবনবৃত্তান্ত")
      )
      assert.ok(
        !draft.body.includes("Reason for the request") &&
          !draft.body.includes("কারণ:")
      )
      if (style === "banglaFormal") {
        assert.match(draft.subject, /[\u0980-\u09ff]/u)
        assert.match(draft.body, /বিনীত,\n\[আপনার পূর্ণ নাম\]$/u)
      } else {
        assert.match(draft.body, /^Dear /)
        assert.match(draft.body, /\[Your Full Name\]$/)
      }
      if (category === "job" || category === "internship") {
        assert.ok(draft.subject.includes(values[category].position ?? ""))
        assert.ok(draft.body.includes(values[category].skills ?? ""))
      }
      if (category === "leave") {
        assert.match(
          draft.body,
          style === "banglaFormal" ? /১২ এপ্রিল,? ২০২৭/ : /12 April 2027/
        )
      }
      if (category === "extension") {
        assert.ok(draft.subject.includes("Tree Analysis"))
        assert.ok(draft.body.includes("Data Structures"))
      }
    })
  }
}

test("formal and short wording differ while optional facts stay grounded", () => {
  for (const category of categories) {
    const formal = generateEmail(category, "formal", values[category])
    const short = generateEmail(category, "short", values[category])
    assert.ok(short.body.length < formal.body.length)
  }
  const internship = generateEmail("internship", "formal", {
    ...values.internship,
    sender: "Amina",
    recipient: "Samira",
    institution: "Example College",
    department: "Economics",
    academicLevel: "Second year",
    duration: "3 months",
    available: "2027-06-01",
  })
  for (const fact of [
    "Amina",
    "Samira",
    "Example College",
    "Economics",
    "Second year",
    "3 months",
    "1 June 2027",
  ]) {
    assert.ok(internship.body.includes(fact))
  }
  const job = generateEmail("job", "formal", {
    ...values.job,
    attachCv: true,
    reference: "J123",
    designation: "Recruitment Lead",
    experience: "Two class projects",
    portfolio: "https://example.com/work",
    additional: "First paragraph.\n\nSecond paragraph.",
  })
  assert.match(job.subject, /J123/)
  assert.match(job.body, /^Dear Recruitment Lead,/)
  assert.match(job.body, /I have attached my CV/)
  assert.match(job.body, /Two class projects/)
  assert.match(job.body, /First paragraph\.\n\nSecond paragraph\./)
  assert.doesNotMatch(
    generateEmail("internship", "formal", {
      ...values.internship,
      attachCv: true,
    }).body,
    /CV/
  )
})

test("only meaningful blanks remain placeholders and other template data stays out", () => {
  assert.match(generateEmail("job", "formal", {}).subject, /\[Job Position\]/)
  const draft = generateEmail("leave", "formal", {
    ...values.leave,
    start: "2027-04-12",
    end: "2027-04-12",
    position: "Unused job title",
    reason: "A previously scheduled appointment",
  })
  assert.match(draft.body, /on 12 April 2027/)
  assert.match(draft.body, /A previously scheduled appointment/)
  assert.doesNotMatch(draft.body, /Unused job title|\[Reason\]/)
  const extension = generateEmail("extension", "formal", {
    ...values.extension,
    courseCode: "CSE101",
    original: "2027-04-12",
    reason: "I need more time to check my references",
  })
  assert.match(extension.body, /Data Structures \(CSE101\)/)
  assert.match(extension.body, /12 April 2027/)
  assert.match(extension.body, /I need more time to check my references/)
})

test("validation covers blanks, optional invalid data, calendar dates, and deadline order", () => {
  assert.deepEqual(validateEmail("job", {}), {
    organization: "required",
    position: "required",
    skills: "required",
  })
  assert.deepEqual(validateEmail("extension", {}), {
    course: "required",
    assignment: "required",
    requested: "required",
  })
  assert.deepEqual(validateEmail("leave", {}), {
    leaveType: "required",
    organization: "required",
    start: "required",
    end: "required",
  })
  assert.equal(
    validateEmail("job", { ...values.job, portfolio: "javascript:1" })
      .portfolio,
    "invalidUrl"
  )
  assert.equal(
    validateEmail("job", { ...values.job, email: "invalid@" }).email,
    "invalidEmail"
  )
  assert.equal(
    validateEmail("job", { ...values.job, skills: "a".repeat(801) }).skills,
    "tooLong"
  )
  assert.equal(
    validateEmail("leave", { ...values.leave, start: "2027-04-15" }).end,
    "leaveRange"
  )
  assert.equal(
    validateEmail("leave", { ...values.leave, leaveType: "holiday" }).leaveType,
    "leaveChoice"
  )
  assert.equal(
    validateEmail("leave", { ...values.leave, end: "2027-02-29" }).end,
    "invalidDate"
  )
  assert.equal(
    validateEmail("extension", { ...values.extension, original: "2027-04-14" })
      .requested,
    "extensionRange"
  )
  assert.equal(
    validateEmail("internship", {
      ...values.internship,
      available: "2027-04-31",
    }).available,
    "invalidDate"
  )
  assert.ok(parseDate("2028-02-29"))
  assert.equal(parseDate("0000-01-01"), null)
  assert.equal(validRecipient("name+tag@example.com"), true)
  assert.equal(validRecipient("name@example"), false)
  assert.equal(validRecipient("a..b@example.com"), false)
  assert.equal(validRecipient("name@example.com, other@example.com"), false)
})

test("Gmail URLs preserve edited Bangla, special characters, and paragraphs and omit blank recipients", () => {
  const draft = {
    subject: "বিষয় & ১০০% +?",
    body: "প্রথম অনুচ্ছেদ।\n\nদ্বিতীয় অনুচ্ছেদ + & %।",
  }
  const result = gmailCompose(draft, "name+tag@example.com")
  assert.ok(result.href)
  const url = new URL(result.href)
  assert.equal(url.origin, "https://mail.google.com")
  assert.equal(url.pathname, "/mail/")
  assert.equal(url.searchParams.get("view"), "cm")
  assert.equal(url.searchParams.get("fs"), "1")
  assert.equal(url.searchParams.get("to"), "name+tag@example.com")
  assert.equal(url.searchParams.get("su"), draft.subject)
  assert.equal(url.searchParams.get("body"), draft.body)
  const blank = gmailCompose(draft, "  ")
  assert.ok(blank.href)
  assert.equal(new URL(blank.href).searchParams.has("to"), false)
  assert.equal(gmailCompose(draft, "bad email").error, "invalidEmail")
  assert.equal(
    gmailCompose({ ...draft, body: "অ".repeat(3000) }, "").error,
    "gmailTooLong"
  )
  assert.equal(formatEmailForCopy(draft), `${draft.subject}\n\n${draft.body}`)
})
