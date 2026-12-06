import { curriculum } from "./roadmaps.ts"

export const specialistRoadmaps = {
  ux: curriculum(`
Research foundations|রিসার্চের ভিত্তি;Research questions|গবেষণা প্রশ্ন;Neutral interviews|নিরপেক্ষ সাক্ষাৎকার;Affinity mapping|অ্যাফিনিটি ম্যাপিং;Synthesize three sample library interviews|লাইব্রেরির তিনটি নমুনা সাক্ষাৎকারের সারাংশ তৈরি করুন
Information architecture|ইনফরমেশন আর্কিটেকচার;User flows|ইউজার ফ্লো;Content grouping|কনটেন্ট গ্রুপিং;Low-fidelity wireframes|খসড়া ওয়্যারফ্রেম;Sketch the book reservation flow|বই রিজার্ভ করার ফ্লো আঁকুন
Interface design|ইন্টারফেস ডিজাইন;Typography and spacing|টাইপোগ্রাফি ও স্পেসিং;Component variants|কম্পোনেন্ট ভ্যারিয়েন্ট;Contrast and focus|কনট্রাস্ট ও ফোকাস;Build a small accessible component kit|ছোট অ্যাক্সেসযোগ্য কম্পোনেন্ট কিট বানান
Prototype and test|প্রোটোটাইপ ও টেস্ট;Interactive prototypes|ইন্টারঅ্যাকটিভ প্রোটোটাইপ;Usability task scripts|ইউজেবিলিটি টেস্টের স্ক্রিপ্ট;Issue severity|সমস্যার গুরুত্ব;Run a reservation usability test|রিজার্ভেশনের ইউজেবিলিটি টেস্ট করুন
Iteration and handoff|ইটারেশন ও হস্তান্তর;Evidence-based prioritization|প্রমাণভিত্তিক অগ্রাধিকার;Responsive annotations|রেসপনসিভ অ্যানোটেশন;Empty and error states|খালি ও এরর স্টেট;Deliver the revised booking flow with notes|নোটসহ সংশোধিত বুকিং ফ্লো দিন
Portfolio story|পোর্টফোলিওর গল্প;Case study structure|কেস স্টাডির কাঠামো;Outcome measurement|ফলাফল পরিমাপ;Design walkthrough|ডিজাইনের ব্যাখ্যা;Publish a case study with limitations and next tests|সীমাবদ্ধতা ও পরবর্তী টেস্টসহ কেস স্টাডি প্রকাশ করুন
`),
  marketing: curriculum(`
Audience and offers|দর্শক ও অফার;Audience segments|দর্শকের বিভাগ;Positioning|পজিশনিং;Conversion goals|কনভার্শন লক্ষ্য;Write a brief for a local tutoring service|স্থানীয় টিউটরিং সেবার ব্রিফ লিখুন
Content and channels|কনটেন্ট ও চ্যানেল;Content pillars|কনটেন্টের মূল বিষয়;Copywriting|কপিরাইটিং;Channel selection|চ্যানেল নির্বাচন;Build a two-week bilingual content calendar|দুই সপ্তাহের দ্বিভাষিক কনটেন্ট ক্যালেন্ডার বানান
Campaign measurement|ক্যাম্পেইন পরিমাপ;UTM tagging|UTM ট্যাগিং;Conversion events|কনভার্শন ইভেন্ট;Reporting baselines|রিপোর্টিং বেসলাইন;Create a mock campaign measurement sheet|নমুনা ক্যাম্পেইন পরিমাপের শিট বানান
Campaign experiments|ক্যাম্পেইন পরীক্ষা;Creative hypotheses|ক্রিয়েটিভ হাইপোথিসিস;A/B test design|A/B টেস্ট ডিজাইন;Budget allocation|বাজেট বরাদ্দ;Plan a small campaign using fictional spend|কাল্পনিক খরচ দিয়ে ছোট ক্যাম্পেইনের পরিকল্পনা করুন
Retention and reporting|রিটেনশন ও রিপোর্টিং;Consent-based email|সম্মতিভিত্তিক ইমেইল;Funnel analysis|ফানেল বিশ্লেষণ;Cost per acquisition|প্রতি গ্রাহক অর্জনের খরচ;Diagnose drop-off using sample funnel data|নমুনা ফানেল ডেটায় কোথায় ব্যবহারকারী হারাচ্ছেন দেখুন
Campaign portfolio|ক্যাম্পেইন পোর্টফোলিও;Executive summaries|সারসংক্ষেপ;Test limitations|পরীক্ষার সীমা;Next-step recommendations|পরবর্তী পদক্ষেপের সুপারিশ;Present the campaign plan and simulated results|ক্যাম্পেইন পরিকল্পনা ও সিমুলেটেড ফলাফল উপস্থাপন করুন
`),
  seo: curriculum(`
Search fundamentals|সার্চের ভিত্তি;Crawling and indexing|ক্রলিং ও ইনডেক্সিং;Search intent|সার্চ ইন্টেন্ট;Keyword grouping|কিওয়ার্ড গ্রুপিং;Map local service queries to relevant pages|স্থানীয় সেবার সার্চকে প্রাসঙ্গিক পেজে ম্যাপ করুন
On-page optimization|অন-পেজ অপটিমাইজেশন;Page titles|পেজ টাইটেল;Headings and internal links|হেডিং ও ইন্টারনাল লিংক;Content briefs|কনটেন্ট ব্রিফ;Rewrite the title and outline for a service page|সেবা পেজের টাইটেল ও আউটলাইন সংশোধন করুন
Technical diagnosis|টেকনিক্যাল সমস্যা যাচাই;Sitemaps|সাইটম্যাপ;Canonical URLs|ক্যানোনিক্যাল URL;Robots directives|রোবট নির্দেশনা;Audit duplicate service URLs on a practice site|অনুশীলন সাইটের ডুপ্লিকেট URL অডিট করুন
Local visibility|স্থানীয় দৃশ্যমানতা;Business profiles|বিজনেস প্রোফাইল;Consistent contact details|সামঞ্জস্যপূর্ণ যোগাযোগের তথ্য;Location landing pages|এলাকাভিত্তিক ল্যান্ডিং পেজ;Draft a local visibility audit for a fictional service|কাল্পনিক সেবার স্থানীয় দৃশ্যমানতা অডিট লিখুন
Measurement|পরিমাপ;Search Console reports|Search Console রিপোর্ট;Clicks and impressions|ক্লিক ও ইমপ্রেশন;Seasonality|মৌসুমি পরিবর্তন;Explain changing click-through rates in sample data|নমুনা ডেটায় ক্লিকের হারের পরিবর্তন ব্যাখ্যা করুন
Prioritized audit|অগ্রাধিকারভিত্তিক অডিট;Impact and effort|প্রভাব ও প্রচেষ্টা;Redirect mapping|রিডাইরেক্ট ম্যাপিং;Recovery tracking|রিকভারি ট্র্যাকিং;Deliver a prioritized SEO audit with measurement plan|পরিমাপ পরিকল্পনাসহ অগ্রাধিকারভিত্তিক SEO অডিট দিন
`),
  analyst: curriculum(`
Spreadsheet foundations|স্প্রেডশিটের ভিত্তি;Data types|ডেটা টাইপ;Missing values|অনুপস্থিত মান;Pivot tables|পিভট টেবিল;Clean and summarize a retail CSV|খুচরা বিক্রির CSV পরিষ্কার করে সারাংশ করুন
Relational queries|রিলেশনাল কোয়েরি;SQL filtering|SQL ফিল্টারিং;Joins and grain|জয়েন ও বিশ্লেষণের একক;Aggregations|অ্যাগ্রিগেশন;Calculate net sales by store and month|দোকান ও মাসভিত্তিক নিট বিক্রি হিসাব করুন
Analysis design|বিশ্লেষণ ডিজাইন;Descriptive statistics|বর্ণনামূলক পরিসংখ্যান;Sampling bias|স্যাম্পলিং পক্ষপাত;Metric definitions|মেট্রিক সংজ্ঞা;Compare sales trends across two store groups|দুই ধরনের দোকানের বিক্রির ধারা তুলনা করুন
Visualization|ডেটা ভিজ্যুয়ালাইজেশন;Chart selection|চার্ট নির্বাচন;Power BI relationships|Power BI রিলেশনশিপ;Basic DAX measures|প্রাথমিক DAX মেজার;Build an interactive sales dashboard|ইন্টারঅ্যাকটিভ বিক্রির ড্যাশবোর্ড বানান
Reproducibility|পুনরুৎপাদনযোগ্যতা;Data dictionaries|ডেটা ডিকশনারি;Validation checks|ভ্যালিডেশন চেক;Refresh workflows|রিফ্রেশ ওয়ার্কফ্লো;Audit dashboard totals against SQL results|SQL ফলাফলের সঙ্গে ড্যাশবোর্ডের মোট মেলান
Decision communication|সিদ্ধান্ত উপস্থাপন;Executive summaries|সারসংক্ষেপ;Uncertainty disclosure|অনিশ্চয়তা ব্যাখ্যা;Stakeholder walkthrough|স্টেকহোল্ডারকে ফলাফল দেখানো;Present retail insights with a reproducible appendix|পুনরুৎপাদনযোগ্য পরিশিষ্টসহ বিক্রির বিশ্লেষণ উপস্থাপন করুন
`),
  graphic: curriculum(`
Visual foundations|ভিজ্যুয়াল ডিজাইনের ভিত্তি;Hierarchy|হায়ারার্কি;Grids and alignment|গ্রিড ও অ্যালাইনমেন্ট;Bangla and Latin typography|বাংলা ও লাতিন টাইপোগ্রাফি;Design a bilingual event poster|দ্বিভাষিক ইভেন্ট পোস্টার ডিজাইন করুন
Vector and color|ভেক্টর ও রঙ;Paths and shapes|পাথ ও শেপ;Color palettes|রঙের প্যালেট;Vector and raster files|ভেক্টর ও রাস্টার ফাইল;Draw a scalable festival mark|আকার পরিবর্তনযোগ্য উৎসবের লোগো আঁকুন
Brand systems|ব্র্যান্ড সিস্টেম;Moodboards|মুডবোর্ড;Logo variations|লোগোর ভ্যারিয়েশন;Usage rules|ব্যবহারের নিয়ম;Make a one-page brand guide|এক পাতার ব্র্যান্ড গাইড বানান
Production design|প্রোডাকশন ডিজাইন;RGB and CMYK|RGB ও CMYK;Bleed and safe areas|ব্লিড ও নিরাপদ এলাকা;Digital export sizes|ডিজিটাল এক্সপোর্ট মাপ;Prepare print and social versions of a poster|পোস্টারের প্রিন্ট ও সোশ্যাল সংস্করণ প্রস্তুত করুন
Feedback and iteration|মতামত ও ইটারেশন;Critique methods|সমালোচনার পদ্ধতি;Readability checks|পঠনযোগ্যতা যাচাই;File organization|ফাইল গুছানো;Revise the identity using documented feedback|নথিভুক্ত মতামত অনুযায়ী ডিজাইন সংশোধন করুন
Portfolio package|পোর্টফোলিও প্যাকেজ;Mockup selection|মকআপ নির্বাচন;File handoff|ফাইল হস্তান্তর;Design rationale|ডিজাইনের যুক্তি;Present a bilingual festival identity kit|দ্বিভাষিক উৎসবের ডিজাইন কিট উপস্থাপন করুন
`),
  government: curriculum(`
Circular and baseline|বিজ্ঞপ্তি ও প্রাথমিক মূল্যায়ন;Source verification|তথ্যসূত্র যাচাই;Eligibility checklist|যোগ্যতা চেকলিস্ট;Diagnostic mock|প্রাথমিক মক পরীক্ষা;Extract requirements from an official example circular|নমুনা অফিসিয়াল বিজ্ঞপ্তি থেকে শর্ত লিখুন
Language practice|ভাষা অনুশীলন;Bangla grammar|বাংলা ব্যাকরণ;English comprehension|ইংরেজি অনুধাবন;Translation|অনুবাদ;Build a language error notebook|ভাষার ভুলের নোটবুক বানান
Quantitative aptitude|গাণিতিক দক্ষতা;Ratios and percentages|অনুপাত ও শতকরা;Time and work|সময় ও কাজ;Estimation checks|আনুমানিক হিসাব যাচাই;Review a timed aptitude set by error type|সময় ধরে গণিতের সেট দিয়ে ভুলের ধরন পর্যালোচনা করুন
Bangladesh and public service|বাংলাদেশ ও জনসেবা;Source-based notes|উৎসভিত্তিক নোট;Basic institutional roles|প্রতিষ্ঠানের মৌলিক ভূমিকা;Current affairs verification|সাম্প্রতিক ঘটনার তথ্য যাচাই;Summarize a public service issue using official sources|অফিসিয়াল উৎস থেকে জনসেবার একটি সমস্যা সংক্ষেপ করুন
Test strategy|পরীক্ষার কৌশল;Timed sections|সময় ধরে অংশভিত্তিক পরীক্ষা;Answer prioritization|উত্তরের অগ্রাধিকার;Error tracking|ভুল ট্র্যাকিং;Compare two mock scores and revise your schedule|দুটি মকের ফল তুলনা করে সময়সূচি সংশোধন করুন
Application and viva|আবেদন ও ভাইভা;Document check|নথি যাচাই;Public service ethics|জনসেবার নৈতিকতা;Structured answers|কাঠামোবদ্ধ উত্তর;Assemble an application checklist and record a mock viva|আবেদন চেকলিস্ট বানিয়ে মক ভাইভা রেকর্ড করুন
`),
  bank: curriculum(`
Recruitment and arithmetic|নিয়োগ ও পাটিগণিত;Recruitment notice review|নিয়োগ বিজ্ঞপ্তি পর্যালোচনা;Ratios and percentages|অনুপাত ও শতকরা;Interest basics|সুদের ভিত্তি;Compare two sample banking notices and take a diagnostic|দুটি নমুনা ব্যাংক নিয়োগ বিজ্ঞপ্তি তুলনা করে প্রাথমিক পরীক্ষা দিন
Data interpretation|ডেটা ব্যাখ্যা;Tables and charts|টেবিল ও চার্ট;Estimation|আনুমানিক হিসাব;Timed arithmetic|সময় ধরে পাটিগণিত;Solve a timed data interpretation set|সময় ধরে ডেটা ব্যাখ্যার সেট সমাধান করুন
Written communication|লিখিত যোগাযোগ;English comprehension|ইংরেজি অনুধাবন;Bangla summary|বাংলা সারাংশ;Formal email|আনুষ্ঠানিক ইমেইল;Write a concise customer notification|গ্রাহকের জন্য সংক্ষিপ্ত নোটিশ লিখুন
Banking fundamentals|ব্যাংকিংয়ের ভিত্তি;Deposits and lending|আমানত ও ঋণ;Payment systems|পেমেন্ট সিস্টেম;Customer due diligence concepts|গ্রাহক যাচাইয়ের ধারণা;Map a fictional account-opening workflow|কাল্পনিক অ্যাকাউন্ট খোলার ওয়ার্কফ্লো ম্যাপ করুন
Controls and service|নিয়ন্ত্রণ ও সেবা;Reconciliation|হিসাব মেলানো;Customer confidentiality|গ্রাহকের গোপনীয়তা;Escalation|এসকেলেশন;Analyze a fictional disputed transaction|কাল্পনিক বিতর্কিত লেনদেন বিশ্লেষণ করুন
Mocks and viva|মক ও ভাইভা;Mixed timed sections|সময় ধরে মিশ্র প্রশ্ন;Banking viva|ব্যাংকিং ভাইভা;Error review|ভুল পর্যালোচনা;Compile a mock log and rehearse three service cases|মক পরীক্ষার লগ বানিয়ে তিনটি সেবা পরিস্থিতি অনুশীলন করুন
`),
  bcs: curriculum(`
Syllabus and baseline|সিলেবাস ও প্রাথমিক মূল্যায়ন;BPSC notices|BPSC নোটিশ;Syllabus mapping|সিলেবাস ম্যাপিং;Diagnostic practice|প্রাথমিক অনুশীলন;Build a BCS syllabus tracker from an official notice|অফিসিয়াল নোটিশ থেকে বিসিএস সিলেবাস ট্র্যাকার বানান
Language and literature|ভাষা ও সাহিত্য;Bangla language and literature|বাংলা ভাষা ও সাহিত্য;English comprehension|ইংরেজি অনুধাবন;Spaced revision|বিরতি দিয়ে পুনরাবৃত্তি;Build and test language revision cards|ভাষা পুনরাবৃত্তির কার্ড বানিয়ে অনুশীলন করুন
Aptitude and science|দক্ষতা ও বিজ্ঞান;Quantitative reasoning|গাণিতিক যুক্তি;Mental ability|মানসিক দক্ষতা;Scientific literacy|বিজ্ঞানভিত্তিক ধারণা;Take a mixed timed aptitude and science set|সময় ধরে গণিত ও বিজ্ঞানের মিশ্র সেট দিন
Bangladesh and world affairs|বাংলাদেশ ও বিশ্ব বিষয়াবলি;Institutional roles|প্রতিষ্ঠানের ভূমিকা;Current-affairs sourcing|সাম্প্রতিক ঘটনার উৎস;Comparative policy notes|তুলনামূলক নীতি নোট;Write a sourced brief on a Bangladesh policy issue|বাংলাদেশের একটি নীতি নিয়ে উৎসসহ সংক্ষিপ্ত লেখা লিখুন
Written preparation|লিখিত প্রস্তুতি;Argument structure|যুক্তির কাঠামো;Evidence and limitations|প্রমাণ ও সীমাবদ্ধতা;Timed essays|সময় ধরে রচনা;Write and self-mark a timed policy essay|সময় ধরে নীতিবিষয়ক রচনা লিখে নিজে মূল্যায়ন করুন
Viva and review|ভাইভা ও পর্যালোচনা;Cadre motivation|ক্যাডার পছন্দের কারণ;Ethical judgment|নৈতিক বিচার;Feedback-based revision|মতামতভিত্তিক সংশোধন;Compile mock results and rehearse a public service viva|মক ফলাফল গুছিয়ে জনসেবা ভাইভা অনুশীলন করুন
`),
}
