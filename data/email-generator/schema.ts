export const categories = ["job", "internship", "leave", "extension"] as const
export const styles = ["formal", "short", "banglaFormal"] as const
export const leaveTypes = [
  "personal",
  "sick",
  "emergency",
  "casual",
  "academic",
  "other",
] as const

export type Category = (typeof categories)[number]
export type Style = (typeof styles)[number]
export type LeaveType = (typeof leaveTypes)[number]

export type FieldName =
  | "sender"
  | "recipient"
  | "designation"
  | "organization"
  | "position"
  | "reference"
  | "skills"
  | "experience"
  | "portfolio"
  | "additional"
  | "email"
  | "institution"
  | "department"
  | "academicLevel"
  | "duration"
  | "available"
  | "start"
  | "end"
  | "leaveType"
  | "reason"
  | "course"
  | "courseCode"
  | "assignment"
  | "original"
  | "requested"

type LabelOverride =
  | "applicant"
  | "student"
  | "teacher"
  | "company"
  | "internshipOrg"
  | "jobPosition"
  | "internshipPosition"
  | "leaveReason"
  | "extensionReason"
  | "leaveAdditional"

export type EmailValues = Partial<Record<FieldName, string>> & {
  attachCv?: boolean
}

export interface EmailDraft {
  subject: string
  body: string
}

interface Field {
  name: FieldName
  label?: LabelOverride
  kind?: "textarea" | "date" | "email" | "url" | "select"
  required?: boolean
}

const recipientEmail: Field = { name: "email", kind: "email" }
const additional: Field = { name: "additional", kind: "textarea" }
const skills: Field = { name: "skills", kind: "textarea", required: true }

export const fields: Record<Category, Field[]> = {
  job: [
    { name: "organization", label: "company", required: true },
    { name: "position", label: "jobPosition", required: true },
    { name: "sender", label: "applicant" },
    { name: "recipient" },
    { name: "designation" },
    { name: "reference" },
    skills,
    { name: "experience", kind: "textarea" },
    { name: "portfolio", kind: "url" },
    recipientEmail,
    additional,
  ],
  internship: [
    { name: "organization", label: "internshipOrg", required: true },
    { name: "position", label: "internshipPosition", required: true },
    { name: "sender", label: "applicant" },
    { name: "recipient" },
    { name: "institution" },
    { name: "department" },
    { name: "academicLevel" },
    { name: "duration" },
    { name: "available", kind: "date" },
    recipientEmail,
    skills,
    additional,
  ],
  leave: [
    { name: "organization", required: true },
    { name: "leaveType", kind: "select", required: true },
    { name: "start", kind: "date", required: true },
    { name: "end", kind: "date", required: true },
    { name: "sender" },
    { name: "recipient" },
    { name: "designation" },
    recipientEmail,
    { name: "reason", kind: "textarea", label: "leaveReason" },
    { ...additional, label: "leaveAdditional" },
  ],
  extension: [
    { name: "course", required: true },
    { name: "assignment", required: true },
    { name: "original", kind: "date" },
    { name: "requested", kind: "date", required: true },
    { name: "sender", label: "student" },
    { name: "recipient", label: "teacher" },
    { name: "courseCode" },
    recipientEmail,
    { name: "reason", kind: "textarea", label: "extensionReason" },
    additional,
  ],
}

export const editorLimits = { subject: 400, body: 12000 }

export const maxLength = (field: Field) => {
  if (field.kind === "textarea") return 800
  if (field.kind === "email") return 254
  if (field.kind === "url") return 500
  return 120
}
