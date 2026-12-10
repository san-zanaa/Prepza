import { BadgeCheck, ContactRound, FileHeart, FileSignature, FileText, MessageSquareWarning, ScrollText } from "lucide-react"
import type { Tool } from "@/types"

export const documentHub: Tool = {
  id: "document-tools", href: "/document-tools", icon: FileText, status: "available", plan: [],
  name: { en: "Document Tools" },
  description: { en: "Create professional letters, business cards, and important documents in minutes." },
}

export const documentTools: Tool[] = [
  { id: "business-card-maker", href: "/business-card-maker", icon: ContactRound, name: { en: "Business Card Maker" }, description: { en: "Design a printable business card." }, status: "available", plan: [] },
  { id: "leave-application-maker", href: "/leave-application-maker", icon: FileSignature, name: { en: "Leave Application Maker" }, description: { en: "Draft and edit a leave application." }, status: "available", plan: [] },
  { id: "complaint-letter-maker", href: "/complaint-letter-maker", icon: MessageSquareWarning, name: { en: "Complaint Letter Maker" }, description: { en: "Write a clear, professional complaint." }, status: "available", plan: [] },
  { id: "thank-you-letter-maker", href: "/thank-you-letter-maker", icon: FileHeart, name: { en: "Thank You Letter Maker" }, description: { en: "Write a personal thank-you letter." }, status: "available", plan: [] },
  { id: "recommendation-letter-template", href: "/recommendation-letter-template", icon: BadgeCheck, name: { en: "Recommendation Letter Template" }, description: { en: "Prepare a recommendation draft for review." }, status: "available", plan: [] },
  { id: "declaration-letter-maker", href: "/declaration-letter-maker", icon: ScrollText, name: { en: "Declaration Letter Maker" }, description: { en: "Prepare an editable formal declaration." }, status: "available", plan: [] },
]
