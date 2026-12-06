import {
  blankLetter,
  generateDraft,
  todayIso,
  type Letter,
  type LetterKind,
} from "@/lib/letters"
import type { Language } from "@/types"

function isoAfter(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

const titles: Record<LetterKind, { en: string; bn: string }> = {
  cover: { en: "Sample Cover Letter", bn: "নমুনা কভার লেটার" },
  "job-application": {
    en: "Sample Job Application Letter",
    bn: "নমুনা চাকরির আবেদনপত্র",
  },
  resignation: { en: "Sample Resignation Letter", bn: "নমুনা পদত্যাগপত্র" },
  reference: { en: "Sample Reference Letter", bn: "নমুনা রেফারেন্স লেটার" },
}

/**
 * Fictional but realistic sample data for each letter type. Everything here is
 * invented on purpose, flagged as a sample, and meant to be replaced.
 */
export function sampleLetter(kind: LetterKind, language: Language): Letter {
  const bn = language === "bn"
  const base = blankLetter(kind, language)
  const fields = sampleFields(kind, bn)
  const letter: Letter = {
    ...base,
    title: titles[kind][language],
    fields,
    sample: true,
  }
  return { ...letter, ...generateDraft(letter) }
}

function sampleFields(
  kind: LetterKind,
  bn: boolean
): Letter["fields"] {
  const date = todayIso()
  switch (kind) {
    case "cover":
      return {
        applicantName: bn ? "রাফিউল হাসান" : "Rafiul Hasan",
        applicantEmail: "rafiul.hasan@example.com",
        applicantPhone: bn ? "০১৭১২-৩৪৫৬৭৮" : "+880 1712-345678",
        applicantLocation: bn ? "ঢাকা, বাংলাদেশ" : "Dhaka, Bangladesh",
        recipientName: bn ? "নুসরাত জাহান" : "Nusrat Jahan",
        recipientDesignation: bn ? "হায়ারিং ম্যানেজার" : "Hiring Manager",
        companyName: bn
          ? "ব্লুপিক সফটওয়্যার লিমিটেড"
          : "Bluepeak Software Limited",
        jobPosition: bn
          ? "জুনিয়র ফ্রন্টএন্ড ডেভেলপার"
          : "Junior Frontend Developer",
        jobReference: "BPS-JD-1042",
        relevantSkills: bn
          ? "React, TypeScript, রেসপনসিভ CSS"
          : "React, TypeScript, responsive CSS",
        relevantExperience: bn
          ? "ছয় মাসের ইন্টার্নশিপে ব্যবহারকারী-মুখী ফর্ম তৈরি ও পরীক্ষা করেছি।"
          : "I completed a six-month internship where I built and tested customer-facing forms.",
        interestReason: bn
          ? "আপনার দল বাংলাদেশজুড়ে ব্যবহৃত অ্যাক্সেসিবিলিটি-কেন্দ্রিক পণ্য তৈরি করে"
          : "your team ships accessibility-focused products used across Bangladesh",
        achievement: bn
          ? "ছবি অপ্টিমাইজেশনের মাধ্যমে নমুনা প্রকল্পের লোডিং সময় ৪০ শতাংশ কমিয়েছি।"
          : "I cut a sample project's load time by 40 percent through image optimisation.",
      }
    case "job-application":
      return {
        applicantName: bn ? "তাসনিম আক্তার" : "Tasnim Akter",
        applicantAddress: bn
          ? "বাড়ি ১২, রোড ৫, ধানমন্ডি, ঢাকা ১২০৫"
          : "House 12, Road 5, Dhanmondi, Dhaka 1205",
        phone: bn ? "০১৮১১-২২৩৩৪৪" : "+880 1811-223344",
        email: "tasnim.akter@example.com",
        recipientName: bn ? "মো. কামরুল ইসলাম" : "Md. Kamrul Islam",
        recipientDesignation: bn
          ? "সিনিয়র ম্যানেজার, এইচআর"
          : "Senior Manager, HR",
        companyName: bn ? "মেঘনা কনসালটিং" : "Meghna Consulting",
        companyAddress: bn
          ? "গুলশান এভিনিউ, ঢাকা ১২১২"
          : "Gulshan Avenue, Dhaka 1212",
        jobPosition: bn ? "মার্কেটিং অ্যাসোসিয়েট" : "Marketing Associate",
        adReference: "MC-HR-2026-18",
        qualifications: bn
          ? "ঢাকা সিটি বিশ্ববিদ্যালয় থেকে মার্কেটিংয়ে বিবিএ, সিজিপিএ ৩.৭৫ / ৪.০০।"
          : "BBA in Marketing from Dhaka City University with a CGPA of 3.75 out of 4.00.",
        relevantExperience: bn
          ? "দুটি ক্যাম্পাস ক্যাম্পেন পরিচালনা করেছি এবং এক বছর ধরে ছাত্রসমাজের সোশ্যাল মিডিয়া সামলেছি।"
          : "I ran two campus campaigns and managed a student society's social media for a year.",
      }
    case "resignation":
      return {
        employeeName: bn ? "ইমরান কবির" : "Imran Kabir",
        employeePosition: bn ? "সফটওয়্যার ইঞ্জিনিয়ার" : "Software Engineer",
        companyName: bn
          ? "চট্টগ্রাম লজিস্টিকস লিমিটেড"
          : "Chittagong Logistics Limited",
        managerName: bn ? "সাদিয়া ইসলাম" : "Sadia Islam",
        managerDesignation: bn ? "সিনিয়র ম্যানেজার" : "Senior Manager",
        resignationDate: date,
        lastWorkingDay: isoAfter(30),
        noticePeriod: bn ? "৩০ দিন" : "30 days",
        reason: bn
          ? "পারিবারিক কারণে ঢাকায় স্থানান্তরিত হচ্ছি।"
          : "I am relocating to Dhaka for family reasons.",
      }
    case "reference":
      return {
        refereeName: bn ? "ড. ফরিদা ইয়াসমিন" : "Dr. Farida Yasmin",
        refereeDesignation: bn
          ? "সহযোগী অধ্যাপক"
          : "Associate Professor",
        refereeOrganization: bn
          ? "ঢাকা ইনস্টিটিউট অব টেকনোলজি"
          : "Dhaka Institute of Technology",
        refereeEmail: "farida.yasmin@example.com",
        refereePhone: bn ? "০১৯২২-৫৫৬৬৭৭" : "+880 1922-556677",
        relationship: bn
          ? "আমার স্নাতকোত্তর থিসিস তত্ত্বাবধায়ক"
          : "my undergraduate thesis supervisor",
        durationKnown: bn ? "দুই বছর" : "two years",
        candidateName: bn ? "মেহেদী হাসান" : "Mehedi Hasan",
        targetPosition: bn
          ? "গ্র্যাজুয়েট ইঞ্জিনিয়ার ট্রেইনি"
          : "Graduate Engineer Trainee",
        recipientName: bn ? "হায়ারিং ম্যানেজার" : "Hiring Manager",
        recipientOrganization: bn
          ? "সানরাইজ ইঞ্জিনিয়ারিং লিমিটেড"
          : "Sunrise Engineering Limited",
        skills: bn
          ? "Python, AutoCAD, কারিগরি প্রতিবেদন লেখা"
          : "Python, AutoCAD, technical report writing",
        strengths: bn
          ? "মেহেদী পদ্ধতিগতভাবে সমস্যা সমাধান করেন এবং কাজের নথি স্পষ্টভাবে রাখেন।"
          : "Mehedi solves problems methodically and documents his work clearly.",
        achievements: bn
          ? "তার থিসিস 'এ' গ্রেড পেয়েছে এবং বিভাগীয় প্রদর্শনীতে নির্বাচিত হয়েছে।"
          : "His thesis was graded A and selected for the departmental showcase.",
      }
  }
}
