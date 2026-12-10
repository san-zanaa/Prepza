import { curriculum } from "./roadmaps.ts"

export const specialistRoadmaps = {
  ux: curriculum(`
Research foundations;Research questions;Neutral interviews;Affinity mapping;Synthesize three sample library interviews
Information architecture;User flows;Content grouping;Low-fidelity wireframes;Sketch the book reservation flow
Interface design;Typography and spacing;Component variants;Contrast and focus;Build a small accessible component kit
Prototype and test;Interactive prototypes;Usability task scripts;Issue severity;Run a reservation usability test
Iteration and handoff;Evidence-based prioritization;Responsive annotations;Empty and error states;Deliver the revised booking flow with notes
Portfolio story;Case study structure;Outcome measurement;Design walkthrough;Publish a case study with limitations and next tests
`),
  marketing: curriculum(`
Audience and offers;Audience segments;Positioning;Conversion goals;Write a brief for a local tutoring service
Content and channels;Content pillars;Copywriting;Channel selection;Build a two-week bilingual content calendar
Campaign measurement;UTM tagging;Conversion events;Reporting baselines;Create a mock campaign measurement sheet
Campaign experiments;Creative hypotheses;A/B test design;Budget allocation;Plan a small campaign using fictional spend
Retention and reporting;Consent-based email;Funnel analysis;Cost per acquisition;Diagnose drop-off using sample funnel data
Campaign portfolio;Executive summaries;Test limitations;Next-step recommendations;Present the campaign plan and simulated results
`),
  seo: curriculum(`
Search fundamentals;Crawling and indexing;Search intent;Keyword grouping;Map local service queries to relevant pages
On-page optimization;Page titles;Headings and internal links;Content briefs;Rewrite the title and outline for a service page
Technical diagnosis;Sitemaps;Canonical URLs;Robots directives;Audit duplicate service URLs on a practice site
Local visibility;Business profiles;Consistent contact details;Location landing pages;Draft a local visibility audit for a fictional service
Measurement;Search Console reports;Clicks and impressions;Seasonality;Explain changing click-through rates in sample data
Prioritized audit;Impact and effort;Redirect mapping;Recovery tracking;Deliver a prioritized SEO audit with measurement plan
`),
  analyst: curriculum(`
Spreadsheet foundations;Data types;Missing values;Pivot tables;Clean and summarize a retail CSV
Relational queries;SQL filtering;Joins and grain;Aggregations;Calculate net sales by store and month
Analysis design;Descriptive statistics;Sampling bias;Metric definitions;Compare sales trends across two store groups
Visualization;Chart selection;Power BI relationships;Basic DAX measures;Build an interactive sales dashboard
Reproducibility;Data dictionaries;Validation checks;Refresh workflows;Audit dashboard totals against SQL results
Decision communication;Executive summaries;Uncertainty disclosure;Stakeholder walkthrough;Present retail insights with a reproducible appendix
`),
  graphic: curriculum(`
Visual foundations;Hierarchy;Grids and alignment;Bangla and Latin typography;Design a bilingual event poster
Vector and color;Paths and shapes;Color palettes;Vector and raster files;Draw a scalable festival mark
Brand systems;Moodboards;Logo variations;Usage rules;Make a one-page brand guide
Production design;RGB and CMYK;Bleed and safe areas;Digital export sizes;Prepare print and social versions of a poster
Feedback and iteration;Critique methods;Readability checks;File organization;Revise the identity using documented feedback
Portfolio package;Mockup selection;File handoff;Design rationale;Present a bilingual festival identity kit
`),
  government: curriculum(`
Circular and baseline;Source verification;Eligibility checklist;Diagnostic mock;Extract requirements from an official example circular
Language practice;Bangla grammar;English comprehension;Translation;Build a language error notebook
Quantitative aptitude;Ratios and percentages;Time and work;Estimation checks;Review a timed aptitude set by error type
Bangladesh and public service;Source-based notes;Basic institutional roles;Current affairs verification;Summarize a public service issue using official sources
Test strategy;Timed sections;Answer prioritization;Error tracking;Compare two mock scores and revise your schedule
Application and viva;Document check;Public service ethics;Structured answers;Assemble an application checklist and record a mock viva
`),
  bank: curriculum(`
Recruitment and arithmetic;Recruitment notice review;Ratios and percentages;Interest basics;Compare two sample banking notices and take a diagnostic
Data interpretation;Tables and charts;Estimation;Timed arithmetic;Solve a timed data interpretation set
Written communication;English comprehension;Bangla summary;Formal email;Write a concise customer notification
Banking fundamentals;Deposits and lending;Payment systems;Customer due diligence concepts;Map a fictional account-opening workflow
Controls and service;Reconciliation;Customer confidentiality;Escalation;Analyze a fictional disputed transaction
Mocks and viva;Mixed timed sections;Banking viva;Error review;Compile a mock log and rehearse three service cases
`),
  bcs: curriculum(`
Syllabus and baseline;BPSC notices;Syllabus mapping;Diagnostic practice;Build a BCS syllabus tracker from an official notice
Language and literature;Bangla language and literature;English comprehension;Spaced revision;Build and test language revision cards
Aptitude and science;Quantitative reasoning;Mental ability;Scientific literacy;Take a mixed timed aptitude and science set
Bangladesh and world affairs;Institutional roles;Current-affairs sourcing;Comparative policy notes;Write a sourced brief on a Bangladesh policy issue
Written preparation;Argument structure;Evidence and limitations;Timed essays;Write and self-mark a timed policy essay
Viva and review;Cadre motivation;Ethical judgment;Feedback-based revision;Compile mock results and rehearse a public service viva
`),
}
