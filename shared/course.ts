export const COURSE = {
  title: "Harborline AI Bootcamp",
  certificateTitle: "Harborline AI Bootcamp",
  tagline: "Practical AI automation for business owners",
  priceUsd: 97,
  priceCents: 9700,
  compareAtUsd: 297,
  savingsUsd: 200,
  savingsPercent: 67,
  passCorrect: 4,
  quizLength: 5,
} as const;

export function stripeCheckoutLineItem() {
  return {
    quantity: 1,
    price_data: {
      currency: "usd" as const,
      unit_amount: COURSE.priceCents,
      product_data: {
        name: "Harborline AI Bootcamp — Holiday Special",
        description:
          "Lifetime access to 6 modules, 30 lessons, 6 workshops, the 90-day playbook, and a verifiable certificate. Holiday price $97, regularly $297.",
      },
    },
  };
}

export type ModuleId =
  | "foundations"
  | "leads"
  | "support"
  | "operations"
  | "marketing"
  | "rollout";

export type PurchaseStatus = "none" | "paid" | "demo";

export interface LessonMeta {
  slug: string;
  title: string;
  minutes: number;
  summary: string;
}

export interface WorkshopMeta {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  minutes: number;
  steps: string[];
}

export interface ModuleMeta {
  id: ModuleId;
  number: number;
  title: string;
  promise: string;
  free: boolean;
  lessons: LessonMeta[];
  workshop: WorkshopMeta;
}

export const CAPSTONE = {
  slug: "capstone",
  title: "Your Complete Business AI Implementation Playbook",
  summary:
    "Compile the six workshop artifacts into one plan you can hand to yourself and your team, then finish the bootcamp.",
  minutes: 40,
} as const;

export const MODULES: ModuleMeta[] = [
  {
    id: "foundations",
    number: 1,
    title: "AI Foundations & Finding High-ROI Automations",
    promise:
      "Find the few tasks where AI will pay for itself, and write a prompt you can use this week.",
    free: true,
    lessons: [
      {
        slug: "where-the-hours-go",
        title: "Where the hours and the money actually go",
        minutes: 10,
        summary:
          "How to price owner time and separate a real bottleneck from a vague wish to use AI.",
      },
      {
        slug: "bottleneck-patterns",
        title: "Five bottleneck patterns worth automating",
        minutes: 11,
        summary:
          "The repeating shapes that show up in service businesses, agencies, shops, and B2B firms.",
      },
      {
        slug: "what-stays-human",
        title: "What to hand to AI, and what stays human",
        minutes: 10,
        summary: "A ladder for drafts, approvals, and the decisions a model should not make.",
      },
      {
        slug: "structured-prompts",
        title: "The structured business prompt",
        minutes: 12,
        summary:
          "Role, context, task, inputs, steps, format, and constraints — one job per prompt.",
      },
      {
        slug: "weekly-rhythm",
        title: "A weekly rhythm that survives the first week",
        minutes: 9,
        summary: "A 45-minute cadence so a workflow is still running after the excitement fades.",
      },
    ],
    workshop: {
      slug: "time-leak-audit",
      title: "Business Time-Leak Audit & ROI Calculator",
      shortTitle: "Time-leak audit",
      summary:
        "Enter three real tasks, see the weekly hours and annual cost, then build and test a prompt for the one worth doing first.",
      minutes: 40,
      steps: ["Three tasks", "The numbers", "Build the prompt", "Test and save"],
    },
  },
  {
    id: "leads",
    number: 2,
    title: "Automating Lead Response & Sales Follow-Up",
    promise:
      "Answer new leads while the request is still warm, and follow up like a disciplined salesperson.",
    free: false,
    lessons: [
      {
        slug: "slow-first-reply",
        title: "The cost of a slow first reply",
        minutes: 9,
        summary: "What the first message has to accomplish before a lead talks to someone else.",
      },
      {
        slug: "qualification-that-sounds-human",
        title: "Qualification that still sounds human",
        minutes: 11,
        summary: "Yes/no rules for fit, timing, budget, and who can say yes — plus an urgent override.",
      },
      {
        slug: "crm-intake",
        title: "CRM intake your sales process will actually use",
        minutes: 10,
        summary: "The few fields worth saving, and the ones that only create clutter.",
      },
      {
        slug: "three-touch-follow-up",
        title: "A three-touch follow-up that is not nagging",
        minutes: 11,
        summary: "Give each message one job, and write a hard stop so the sequence ends.",
      },
      {
        slug: "quote-prep",
        title: "Quote prep: AI drafts, a human prices",
        minutes: 10,
        summary: "Assemble the quote email from field notes and a price a person entered.",
      },
    ],
    workshop: {
      slug: "lead-follow-up",
      title: "Lead Intake & Follow-Up Flow Builder",
      shortTitle: "Lead follow-up flow",
      summary:
        "Set qualification rules, write a three-touch sequence, and run it against an urgent lead and a price shopper.",
      minutes: 45,
      steps: ["Scenario", "Qualification", "Three touches", "Simulator", "Review"],
    },
  },
  {
    id: "support",
    number: 3,
    title: "Customer Support, FAQs & Inbox Triage",
    promise:
      "Give customers consistent answers, and keep a human on the messages that can hurt the business.",
    free: false,
    lessons: [
      {
        slug: "inconsistent-replies",
        title: "Inconsistent replies are a reputation problem",
        minutes: 9,
        summary: "Two staff members, two answers to the same question, and why customers feel it.",
      },
      {
        slug: "knowledge-base",
        title: "A knowledge base AI is allowed to trust",
        minutes: 11,
        summary: "Question, approved answer, owner, and the rule that unwritten policy cannot be said.",
      },
      {
        slug: "replies-in-your-voice",
        title: "Reply drafts that sound like the company",
        minutes: 10,
        summary: "A short skeleton: acknowledge, answer, next step, and a human name.",
      },
      {
        slug: "escalation-rules",
        title: "Escalation rules that protect the customer",
        minutes: 11,
        summary: "What the AI handles, what a person handles, and what the customer hears while they wait.",
      },
      {
        slug: "trust-mistakes",
        title: "Five mistakes that break trust",
        minutes: 10,
        summary: "Invented policy, public arguments, fake apologies, leaked data, and unauthorized discounts.",
      },
    ],
    workshop: {
      slug: "support-triage",
      title: "Support Triage & Guardrails Lab",
      shortTitle: "Support triage lab",
      summary:
        "Sort realistic customer messages, write the escalation line, and leave with a support playbook.",
      minutes: 45,
      steps: ["Sort the inbox", "Knowledge base", "Guardrails", "Playbook"],
    },
  },
  {
    id: "operations",
    number: 4,
    title: "Operations, SOPs & Back-Office Admin Automation",
    promise: "Turn one messy internal process into a one-page spec a no-code tool can run.",
    free: false,
    lessons: [
      {
        slug: "one-page-sop",
        title: "Tribal knowledge into a one-page SOP",
        minutes: 10,
        summary: "Trigger, steps, owner, and a done-when line a new hire could follow on a Tuesday.",
      },
      {
        slug: "four-box-automation",
        title: "Trigger, AI step, human check, final action",
        minutes: 11,
        summary: "The four boxes every automation in this bootcamp has to show.",
      },
      {
        slug: "client-onboarding",
        title: "Client onboarding without the scramble",
        minutes: 10,
        summary: "Collect the assets you need and keep the kickoff conversation human.",
      },
      {
        slug: "invoices-notes-calendar",
        title: "Invoices, meeting notes, and the calendar",
        minutes: 10,
        summary: "Three back-office workflows that pay off without a custom app.",
      },
      {
        slug: "choosing-a-tool",
        title: "Choosing Zapier, Make, or n8n",
        minutes: 9,
        summary: "Pick the tool the person who will maintain it can actually live with.",
      },
    ],
    workshop: {
      slug: "sop-blueprint",
      title: "SOP-to-Automation Blueprint Lab",
      shortTitle: "SOP blueprint",
      summary:
        "Map a real process from trigger to final action and export a spec you can build in a no-code tool.",
      minutes: 40,
      steps: ["The process", "Map the steps", "Export the spec"],
    },
  },
  {
    id: "marketing",
    number: 5,
    title: "Marketing, Reviews & Content Systems",
    promise: "Sound like yourselves in public, and turn one true story into a week of content.",
    free: false,
    lessons: [
      {
        slug: "brand-voice",
        title: "Capture a brand voice from real writing",
        minutes: 10,
        summary: "Mine five emails you were proud of. Skip the pile of flattering adjectives.",
      },
      {
        slug: "review-responses",
        title: "Review responses that sound like the owner",
        minutes: 11,
        summary: "Praise, mixed reviews, and public complaints — each with a different job.",
      },
      {
        slug: "one-story-many-pieces",
        title: "One customer story, a week of content",
        minutes: 10,
        summary: "Five doors from a single true story, without inventing a customer you don't have.",
      },
      {
        slug: "marketing-stays-human",
        title: "What marketing should keep human",
        minutes: 9,
        summary: "Claims, apologies, competitor talk, and prices stay with a person.",
      },
      {
        slug: "weekly-content-system",
        title: "A weekly system the team can run",
        minutes: 9,
        summary: "A weekday cadence that asks about 45 minutes from the owner.",
      },
    ],
    workshop: {
      slug: "brand-voice-studio",
      title: "Brand Voice & Content Multiplier Studio",
      shortTitle: "Voice and content studio",
      summary:
        "Define the voice, write three review responses, and assemble a repeatable week from one story.",
      minutes: 45,
      steps: ["Voice profile", "Review replies", "Content week", "Studio preview"],
    },
  },
  {
    id: "rollout",
    number: 6,
    title: "Security, Team Rollout & 90-Day AI Roadmap",
    promise: "Protect customer data, get the team using the work, and commit to 90 days.",
    free: false,
    lessons: [
      {
        slug: "data-boundaries",
        title: "Data you never paste into a public AI tool",
        minutes: 11,
        summary: "A practical redaction habit for customer, financial, and staff information.",
      },
      {
        slug: "team-buy-in",
        title: "Getting the team to actually use it",
        minutes: 10,
        summary: "Start with one chore people hate, and let the person who does it edit the prompt.",
      },
      {
        slug: "measuring-roi",
        title: "Measuring ROI without vanity metrics",
        minutes: 10,
        summary: "Hours returned, cycle time, and mistakes that reached a customer.",
      },
      {
        slug: "shiny-objects",
        title: "Avoiding shiny-object syndrome",
        minutes: 8,
        summary: "One new workflow at a time, and a not-now list for everything else.",
      },
      {
        slug: "operating-cadence",
        title: "The operating cadence after the bootcamp",
        minutes: 9,
        summary: "A monthly review, an owner for each workflow, and a definition of done at day 90.",
      },
    ],
    workshop: {
      slug: "rollout-builder",
      title: "Company AI Policy & 30-60-90 Day Rollout Builder",
      shortTitle: "Policy and rollout",
      summary:
        "Write a one-page team policy and a phased checklist your company can start on Monday.",
      minutes: 40,
      steps: ["One-page policy", "30-60-90 checklist", "Preview and save"],
    },
  },
];

export interface PublicUser {
  id: string;
  email: string;
  fullName: string;
  purchaseStatus: PurchaseStatus;
  purchasedAt: string | null;
}

export interface PublicCertificate {
  id: string;
  fullName: string;
  courseTitle: string;
  issuedAt: string;
}

export function hasFullAccess(user: Pick<PublicUser, "purchaseStatus"> | null | undefined): boolean {
  return !!user && user.purchaseStatus !== "none";
}

export function getModule(id: string): ModuleMeta | undefined {
  return MODULES.find((module) => module.id === id);
}

export function findLesson(slug: string): { lesson: LessonMeta; module: ModuleMeta } | undefined {
  for (const module of MODULES) {
    const lesson = module.lessons.find((item) => item.slug === slug);
    if (lesson) return { lesson, module };
  }
  return undefined;
}

export function findWorkshop(slug: string): { workshop: WorkshopMeta; module: ModuleMeta } | undefined {
  for (const module of MODULES) {
    if (module.workshop.slug === slug) return { workshop: module.workshop, module };
  }
  return undefined;
}

export function moduleUnlocked(module: ModuleMeta, user: Pick<PublicUser, "purchaseStatus"> | null): boolean {
  return module.free || hasFullAccess(user);
}

export function lessonCount(): number {
  return MODULES.reduce((sum, module) => sum + module.lessons.length, 0);
}
