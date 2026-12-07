import { BadgeCheck, ContactRound, FileHeart, FileSignature, FileText, MessageSquareWarning, ScrollText } from "lucide-react"
import type { Tool } from "@/types"

export const documentHub: Tool = {
  id: "document-tools", href: "/document-tools", icon: FileText, status: "available", plan: [],
  name: { en: "Document Tools", bn: "ডকুমেন্ট টুলস" },
  description: { en: "Create professional letters, business cards, and important documents in minutes.", bn: "সহজে পেশাদার চিঠি, বিজনেস কার্ড ও গুরুত্বপূর্ণ নথি তৈরি করুন।" },
}

export const documentTools: Tool[] = [
  { id: "business-card-maker", href: "/business-card-maker", icon: ContactRound, name: { en: "Business Card Maker", bn: "বিজনেস কার্ড তৈরি" }, description: { en: "Design a printable business card.", bn: "প্রিন্ট করার জন্য বিজনেস কার্ড তৈরি করুন।" }, status: "available", plan: [] },
  { id: "leave-application-maker", href: "/leave-application-maker", icon: FileSignature, name: { en: "Leave Application Maker", bn: "ছুটির আবেদনপত্র তৈরি" }, description: { en: "Draft and edit a leave application.", bn: "ছুটির আবেদনপত্র তৈরি ও সম্পাদনা করুন।" }, status: "available", plan: [] },
  { id: "complaint-letter-maker", href: "/complaint-letter-maker", icon: MessageSquareWarning, name: { en: "Complaint Letter Maker", bn: "অভিযোগপত্র তৈরি" }, description: { en: "Write a clear, professional complaint.", bn: "স্পষ্ট ও পেশাদার অভিযোগপত্র লিখুন।" }, status: "available", plan: [] },
  { id: "thank-you-letter-maker", href: "/thank-you-letter-maker", icon: FileHeart, name: { en: "Thank You Letter Maker", bn: "ধন্যবাদপত্র তৈরি" }, description: { en: "Write a personal thank-you letter.", bn: "ব্যক্তিগত ধন্যবাদপত্র লিখুন।" }, status: "available", plan: [] },
  { id: "recommendation-letter-template", href: "/recommendation-letter-template", icon: BadgeCheck, name: { en: "Recommendation Letter Template", bn: "সুপারিশপত্রের নমুনা" }, description: { en: "Prepare a recommendation draft for review.", bn: "পর্যালোচনার জন্য সুপারিশপত্রের খসড়া তৈরি করুন।" }, status: "available", plan: [] },
  { id: "declaration-letter-maker", href: "/declaration-letter-maker", icon: ScrollText, name: { en: "Declaration Letter Maker", bn: "ঘোষণাপত্র তৈরি" }, description: { en: "Prepare an editable formal declaration.", bn: "সম্পাদনাযোগ্য আনুষ্ঠানিক ঘোষণাপত্র তৈরি করুন।" }, status: "available", plan: [] },
]
