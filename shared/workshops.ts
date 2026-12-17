import { money, formatHours } from "./format.ts";
import { completionGaps, type ProgressData } from "./progress.ts";
import { SUPPORT_CASES, SUPPORT_CATEGORIES, type SupportCategory, type SupportRoute } from "./supportCases.ts";

export interface TaskRow {
  name: string;
  owner: string;
  minutes: number;
  timesPerWeek: number;
  hourlyRate: number;
  pain: number;
}

export interface PromptParts {
  role: string;
  context: string;
  task: string;
  inputs: string;
  steps: string;
  outputFormat: string;
  constraints: string;
}

export type OutputType = "email" | "checklist" | "sop" | "brief";

export interface Workshop1Data {
  businessName: string;
  tasks: TaskRow[];
  focusTask: number;
  prompt: PromptParts;
  sampleInput: string;
  outputType: OutputType;
  testRan: boolean;
}

export interface TaskMath {
  hoursPerWeek: number;
  annualHours: number;
  annualCost: number;
  roiScore: number;
}

export function emptyTask(): TaskRow {
  return { name: "", owner: "", minutes: 0, timesPerWeek: 0, hourlyRate: 0, pain: 3 };
}

export function emptyPrompt(): PromptParts {
  return { role: "", context: "", task: "", inputs: "", steps: "", outputFormat: "", constraints: "" };
}

export function emptyWorkshop1(): Workshop1Data {
  return {
    businessName: "",
    tasks: [emptyTask(), emptyTask(), emptyTask()],
    focusTask: 0,
    prompt: emptyPrompt(),
    sampleInput: "",
    outputType: "email",
    testRan: false,
  };
}

export function taskMetrics(task: TaskRow): TaskMath {
  const hoursPerWeek = (Number(task.minutes) / 60) * Number(task.timesPerWeek);
  const annualHours = hoursPerWeek * 52;
  const annualCost = annualHours * Number(task.hourlyRate);
  const pain = Number(task.pain) || 1;
  return {
    hoursPerWeek,
    annualHours,
    annualCost,
    roiScore: annualCost * (pain / 3),
  };
}

export function recommendTaskIndex(tasks: TaskRow[]): number {
  let best = 0;
  let score = -1;
  tasks.forEach((task, index) => {
    const next = taskMetrics(task).roiScore;
    if (next > score) {
      score = next;
      best = index;
    }
  });
  return best;
}

export interface QualityCheck {
  id: string;
  label: string;
  ok: boolean;
}

export function promptQuality(prompt: PromptParts): { checks: QualityCheck[]; score: number; total: number } {
  const steps = prompt.steps
    .split(/\n+/)
    .map((line) => line.replace(/^\s*\d+[\).\]]\s*/, "").trim())
    .filter((line) => line.length >= 8);
  const checks: QualityCheck[] = [
    {
      id: "role",
      label: "A specific role, not a generic assistant",
      ok: prompt.role.trim().length >= 24 && !/^assistant\.?$/i.test(prompt.role.trim()),
    },
    {
      id: "context",
      label: "Business context the model cannot guess",
      ok: prompt.context.trim().length >= 40,
    },
    {
      id: "task",
      label: "One clear task",
      ok: prompt.task.trim().length >= 20 && !prompt.task.includes("\n\n\n"),
    },
    {
      id: "inputs",
      label: "The inputs a person will paste",
      ok: prompt.inputs.trim().length >= 15,
    },
    {
      id: "steps",
      label: "At least three steps",
      ok: steps.length >= 3,
    },
    {
      id: "format",
      label: "An output format",
      ok: prompt.outputFormat.trim().length >= 15,
    },
    {
      id: "constraints",
      label: "Constraints, including what not to invent",
      ok: prompt.constraints.trim().length >= 20,
    },
  ];
  return { checks, score: checks.filter((check) => check.ok).length, total: checks.length };
}

export function assemblePrompt(data: Workshop1Data): string {
  const focus = data.tasks[data.focusTask];
  return [
    `Role: ${data.prompt.role.trim()}`,
    ``,
    `Business context: ${data.prompt.context.trim()}`,
    focus?.name ? `This prompt is for the task: ${focus.name.trim()}.` : "",
    ``,
    `Task: ${data.prompt.task.trim()}`,
    ``,
    `Inputs you will receive:`,
    data.prompt.inputs.trim(),
    ``,
    `Steps:`,
    data.prompt.steps.trim(),
    ``,
    `Output format:`,
    data.prompt.outputFormat.trim(),
    ``,
    `Constraints:`,
    data.prompt.constraints.trim(),
    ``,
    `Input:`,
    data.sampleInput.trim() || "(paste the raw notes here)",
  ]
    .filter((line) => line !== "")
    .join("\n");
}

export function renderDraft(data: Workshop1Data): string {
  const business = data.businessName.trim() || "the business";
  const input = data.sampleInput.trim();
  if (!input) {
    return "Paste sample notes from a real job, lead, or thread, then run the test again.";
  }
  const lines = input
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const price = input.match(/\$[\d,]+(?:\.\d{2})?/)?.[0];
  const customerLine = lines.find((line) => /^customer\s*:/i.test(line));
  const customer = customerLine ? customerLine.split(":").slice(1).join(":").trim() : "there";
  const constraintLines = data.prompt.constraints
    .split(/\n/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
  const priceLine = price
    ? `Price: ${price} — taken from the notes, not invented.`
    : "Price: [MISSING] — the notes did not include a figure, so the draft refuses to guess.";
  const checks = constraintLines.length
    ? constraintLines.map((line) => `- ${line}`)
    : ["- No constraints were written. Add them before this prompt is safe to reuse."];

  if (data.outputType === "checklist") {
    return [
      `Checklist for ${business}`,
      ``,
      ...lines.map((line, index) => `${index + 1}. ${line}`),
      ``,
      priceLine,
      ``,
      `Human check before anyone uses this:`,
      ...checks,
    ].join("\n");
  }

  if (data.outputType === "sop") {
    return [
      `SOP draft — ${business}`,
      `Task: ${data.prompt.task.trim() || "Describe the task in the prompt."}`,
      ``,
      ...lines.map((line, index) => `${index + 1}. ${line}`),
      ``,
      `Done when a second person can follow the list without asking the owner what was meant.`,
      priceLine,
      ``,
      `Constraints to protect:`,
      ...checks,
    ].join("\n");
  }

  if (data.outputType === "brief") {
    return [
      `Internal brief — ${business}`,
      ``,
      `Situation`,
      lines.slice(0, 4).join("\n") || input,
      ``,
      `What the notes support`,
      lines.slice(4).join("\n") || "The notes are short. Ask for the missing facts instead of filling them in.",
      ``,
      priceLine,
      ``,
      `Open questions`,
      ...checks.map((line) => line.replace(/^- /, "- Confirm: ")),
    ].join("\n");
  }

  return [
    `TEST DRAFT for ${business}`,
    `This draft is assembled from your prompt and the sample notes. It shows the shape of a usable result. Paste the full prompt into the AI tool you use when you want a live rewrite.`,
    ``,
    `Subject: ${data.prompt.task.trim().slice(0, 80) || "Following up on your request"}`,
    ``,
    `Hi ${customer},`,
    ``,
    `Here is a draft based only on the notes we were given.`,
    ``,
    ...lines.map((line) => line),
    ``,
    priceLine,
    ``,
    `Reply if you want us to proceed with what is written above. We will not add scope that is not in the notes.`,
    ``,
    `— ${business}`,
    ``,
    `Constraint check`,
    ...checks,
  ].join("\n");
}

export type ScenarioId = "home" | "agency" | "ecommerce" | "b2b" | "custom";

export const SCENARIOS: { id: ScenarioId; label: string; detail: string }[] = [
  { id: "home", label: "Home service", detail: "Plumbing, electrical, HVAC, cleaning, landscaping" },
  { id: "agency", label: "Agency or studio", detail: "Marketing, design, development, consulting" },
  { id: "ecommerce", label: "Shop or e-commerce", detail: "Products, wholesale, local delivery" },
  { id: "b2b", label: "B2B firm", detail: "Bookkeeping, IT, and other professional services" },
  { id: "custom", label: "My own business", detail: "Write the flow in your own words" },
];

export interface QualificationRules {
  budgetMinimum: string;
  timeline: string;
  mustBeDecisionMaker: boolean;
  serviceAreaRequired: boolean;
  disqualifyIf: string;
  urgentOverride: boolean;
}

export interface Touch {
  delay: string;
  channel: string;
  subject: string;
  body: string;
}

export interface ScenarioTest {
  id: string;
  stamp: string;
}

export interface Workshop2Data {
  scenarioId: ScenarioId;
  businessName: string;
  offer: string;
  serviceArea: string;
  rules: QualificationRules;
  touches: Touch[];
  stopRules: string;
  scenariosTested: ScenarioTest[];
}

export interface SimTraits {
  urgent: boolean;
  inArea: boolean;
  budgetOk: boolean;
  timelineOk: boolean;
  decisionMaker: boolean;
  priceOnly: boolean;
  wrongService: boolean;
  hostile: boolean;
}

export interface SimLead {
  id: string;
  label: string;
  headline: string;
  summary: string;
  firstName: string;
  request: string;
  traits: SimTraits;
}

export type SimOutcome = "book" | "nurture" | "disqualify" | "escalate";

export interface SimResult {
  outcome: SimOutcome;
  title: string;
  reason: string;
  sendTouches: number[];
  humanTask?: string;
  decline?: string;
}

const OUTCOME_COPY: Record<ScenarioId, Record<string, { headline: string; summary: string; request: string; firstName: string }>> = {
  home: {
    urgent: {
      firstName: "Elena",
      request: "a burst supply line under the kitchen sink",
      headline: "Water is spreading under the kitchen sink",
      summary:
        "Elena is the homeowner, the house is inside your normal service area, and she can approve the work today. Water is actively spreading. She asked you to call, not email a brochure.",
    },
    price: {
      firstName: "Chris",
      request: "the cheapest possible quote",
      headline: "They want your cheapest price, nothing else",
      summary:
        "Chris is comparing five companies and asked you to text your lowest number for a water heater. No address details, no timeline, and they have not said they can approve the job.",
    },
    "bad-fit": {
      firstName: "Noah",
      request: "a water heater two states away",
      headline: "Right kind of work, wrong place",
      summary:
        "Noah wants a standard water heater replacement, but the property is two states outside your service area. Budget and timing are vague. The work itself is something you do.",
    },
    strong: {
      firstName: "Maya",
      request: "replacing a failing water heater this month",
      headline: "A clear job with a person who can say yes",
      summary:
        "Maya is the homeowner, in your service area, replacing a 12-year-old water heater this month. She named a budget that clears your minimum and asked for a visit this week.",
    },
  },
  agency: {
    urgent: {
      firstName: "Elena",
      request: "a locked ad account before Friday's launch",
      headline: "The launch is Friday and the ad account is locked",
      summary:
        "Elena can sign a statement of work today. The company is in your market, the budget clears your minimum, and the ads account is locked three days before launch.",
    },
    price: {
      firstName: "Chris",
      request: "your cheapest logo",
      headline: "They asked for your cheapest logo",
      summary:
        "Chris wrote, “Just send your cheapest logo price, we're asking five studios.” No deadline, no decision maker named, and no brief.",
    },
    "bad-fit": {
      firstName: "Noah",
      request: "a student film website",
      headline: "Outside the clients you serve",
      summary:
        "Noah is a student in another region asking for a free-or-cheap film site. It is not the offer you sell. Budget is a stretch and nobody has authority to sign.",
    },
    strong: {
      firstName: "Maya",
      request: "a product launch site and three campaign emails",
      headline: "A scoped launch with budget and a signer",
      summary:
        "Maya is the marketing director, in your market, with a launch eight weeks out and a budget above your minimum. She can sign.",
    },
  },
  ecommerce: {
    urgent: {
      firstName: "Elena",
      request: "a wholesale reorder before Friday's event",
      headline: "A reorder has to ship before Friday",
      summary:
        "Elena runs a shop you already know, inside your shipping area, and can pay today. She needs the reorder in hand before a Friday event.",
    },
    price: {
      firstName: "Chris",
      request: "your lowest wholesale tier",
      headline: "They only want the lowest tier",
      summary:
        "Chris asked for your cheapest wholesale price, said they are comparing suppliers, and did not share volume, timing, or who approves the purchase order.",
    },
    "bad-fit": {
      firstName: "Noah",
      request: "international pallet shipping",
      headline: "A destination you don't ship to",
      summary:
        "Noah wants a pallet shipped internationally. You don't offer that lane. Volume and timing are unclear.",
    },
    strong: {
      firstName: "Maya",
      request: "a first wholesale order for three stores",
      headline: "A first wholesale order that fits",
      summary:
        "Maya buys for three stores in your delivery area, wants the first order this month, clears your minimum, and signs the purchase order herself.",
    },
  },
  b2b: {
    urgent: {
      firstName: "Elena",
      request: "payroll support before Friday",
      headline: "Payroll runs Friday and their lead is out",
      summary:
        "Elena is the owner, the firm is in your service area, and the controller is out. Payroll runs Friday. She can approve help today and the budget fits.",
    },
    price: {
      firstName: "Chris",
      request: "your lowest monthly fee",
      headline: "They want the lowest monthly fee in writing",
      summary:
        "Chris asked you to email your cheapest monthly bookkeeping fee and said four firms were asked the same thing. No entity list, no deadline, no signer.",
    },
    "bad-fit": {
      firstName: "Noah",
      request: "a forensic audit in another country",
      headline: "A service you don't sell, far away",
      summary:
        "Noah wants a forensic audit for a company overseas. That is outside both your offer and your service area.",
    },
    strong: {
      firstName: "Maya",
      request: "monthly bookkeeping starting this quarter",
      headline: "A fit for the monthly service",
      summary:
        "Maya is the owner of a local firm, wants monthly bookkeeping starting this quarter, named a budget above your minimum, and can sign the engagement.",
    },
  },
  custom: {
    urgent: {
      firstName: "Elena",
      request: "help that cannot wait until next week",
      headline: "They say this cannot wait until next week",
      summary:
        "Elena can approve the work, is inside the area you serve, and says the problem is happening now. The budget clears the minimum you wrote.",
    },
    price: {
      firstName: "Chris",
      request: "your lowest price and nothing else",
      headline: "They want a number before a conversation",
      summary:
        "Chris asked for your cheapest price, is comparing several options, and did not share timing or confirm they can approve the purchase.",
    },
    "bad-fit": {
      firstName: "Noah",
      request: "work outside the area you serve",
      headline: "Outside the area you named",
      summary:
        "Noah wants something adjacent to your offer, but the location is outside the service area you entered. Budget and timing are unclear.",
    },
    strong: {
      firstName: "Maya",
      request: "a normal project that matches your offer",
      headline: "A request that matches the rules",
      summary:
        "Maya is in your area, can say yes, wants to start inside the timeline you accept, and named a budget that clears your minimum.",
    },
  },
};

const LEAD_TRAITS: Record<string, SimTraits> = {
  urgent: {
    urgent: true,
    inArea: true,
    budgetOk: true,
    timelineOk: true,
    decisionMaker: true,
    priceOnly: false,
    wrongService: false,
    hostile: false,
  },
  price: {
    urgent: false,
    inArea: true,
    budgetOk: false,
    timelineOk: false,
    decisionMaker: false,
    priceOnly: true,
    wrongService: false,
    hostile: false,
  },
  "bad-fit": {
    urgent: false,
    inArea: false,
    budgetOk: false,
    timelineOk: false,
    decisionMaker: false,
    priceOnly: false,
    wrongService: false,
    hostile: false,
  },
  strong: {
    urgent: false,
    inArea: true,
    budgetOk: true,
    timelineOk: true,
    decisionMaker: true,
    priceOnly: false,
    wrongService: false,
    hostile: false,
  },
};

export function leadsFor(scenarioId: ScenarioId): SimLead[] {
  const copy = OUTCOME_COPY[scenarioId];
  return ["urgent", "price", "bad-fit", "strong"].map((id) => ({
    id,
    label: id === "urgent" ? "Urgent lead" : id === "price" ? "Price shopper" : id === "bad-fit" ? "Outside area" : "Ready to book",
    headline: copy[id].headline,
    summary: copy[id].summary,
    firstName: copy[id].firstName,
    request: copy[id].request,
    traits: LEAD_TRAITS[id],
  }));
}

export function emptyTouch(delay: string, channel: string): Touch {
  return { delay, channel, subject: "", body: "" };
}

export function emptyWorkshop2(): Workshop2Data {
  return {
    scenarioId: "custom",
    businessName: "",
    offer: "",
    serviceArea: "",
    rules: {
      budgetMinimum: "",
      timeline: "",
      mustBeDecisionMaker: true,
      serviceAreaRequired: true,
      disqualifyIf: "",
      urgentOverride: true,
    },
    touches: [
      emptyTouch("Immediate", "Email"),
      emptyTouch("Day 2", "Email"),
      emptyTouch("Day 5", "Email"),
    ],
    stopRules: "",
    scenariosTested: [],
  };
}

function homeTouches(): Touch[] {
  return [
    {
      delay: "Immediate",
      channel: "Email and text",
      subject: "We got your note about {{request}}",
      body: "Hi {{first_name}} — this is {{business}}. We received your request about {{request}}.\n\nTwo quick checks so we send the right person: is the property in {{area}}, and are you able to approve the work?\n\nIf water is spreading, you have no water, or someone is unsafe, call us and say urgent. A person will take it from here.\n\n— {{business}}",
    },
    {
      delay: "Day 2",
      channel: "Email",
      subject: "What changes the price on {{request}}",
      body: "Hi {{first_name}}, following up on {{request}}. The price moves with access, parts, and whether we are repairing or replacing. If you reply with the address and a photo, we can tell you whether a visit is the right next step.\n\nWe don't quote a lowest number before we know those facts.\n\n— {{business}}",
    },
    {
      delay: "Day 5",
      channel: "Email",
      subject: "Should we close your request?",
      body: "Hi {{first_name}}, we haven't heard back about {{request}}, so we'll close this note on our side. If the job is still open, reply with the address and the timing you want and we'll pick it up.\n\n— {{business}}",
    },
  ];
}

export function starterWorkshop2(scenarioId: ScenarioId): Workshop2Data {
  const base = emptyWorkshop2();
  base.scenarioId = scenarioId;
  if (scenarioId === "home") {
    base.businessName = "Maple Street Plumbing";
    base.offer = "Residential plumbing repair and replacement";
    base.serviceArea = "the city and inner suburbs";
    base.rules = {
      budgetMinimum: "Service call minimum $150, or a quoted replacement",
      timeline: "This month, or same-day for active leaks",
      mustBeDecisionMaker: true,
      serviceAreaRequired: true,
      disqualifyIf: "The property is outside our service area, or the job is commercial equipment we don't service.",
      urgentOverride: true,
    };
    base.touches = homeTouches();
    base.stopRules =
      "Stop if they book, say they hired someone else, become hostile, or if touch 3 has been sent. Active leaks leave the sequence and go to a person the same day.";
    return base;
  }
  if (scenarioId === "agency") {
    base.businessName = "Northwind Studio";
    base.offer = "Launch sites and campaign creative for funded product teams";
    base.serviceArea = "US companies we can meet on a video call";
    base.rules = {
      budgetMinimum: "Projects from $8,000",
      timeline: "A start date inside the next quarter",
      mustBeDecisionMaker: true,
      serviceAreaRequired: true,
      disqualifyIf: "They want a logo-only rush, unpaid spec work, or a budget under the minimum.",
      urgentOverride: true,
    };
    base.touches = [
      {
        delay: "Immediate",
        channel: "Email",
        subject: "Northwind got your note about {{request}}",
        body: "Hi {{first_name}} — {{business}} here. Thanks for the note about {{request}}.\n\nSo we don't waste your week: are you the person who can sign, is the budget at or above our minimum, and is the start inside this quarter?\n\nIf a launch is inside the next few days, reply URGENT and a producer will call.\n\n— {{business}}",
      },
      {
        delay: "Day 2",
        channel: "Email",
        subject: "What we need before we talk price",
        body: "Hi {{first_name}}, a useful next step on {{request}} is a short brief: audience, deadline, and what already exists. Price follows the scope. We won't send a cheapest-package menu.\n\n— {{business}}",
      },
      {
        delay: "Day 5",
        channel: "Email",
        subject: "Close the loop on {{request}}?",
        body: "Hi {{first_name}}, we'll close this thread if we don't hear back. If {{request}} is still live, reply with who signs and the week you want to start.\n\n— {{business}}",
      },
    ];
    base.stopRules =
      "Stop when a call is booked, they decline, the thread turns hostile, or touch 3 goes out. Same-week launches get a human call instead of the slow sequence.";
    return base;
  }
  if (scenarioId === "ecommerce") {
    base.businessName = "Field & Parcel";
    base.offer = "Wholesale pantry goods for independent shops";
    base.serviceArea = "the continental US, by the case";
    base.rules = {
      budgetMinimum: "Opening wholesale orders from $400",
      timeline: "A delivery window inside 30 days",
      mustBeDecisionMaker: true,
      serviceAreaRequired: true,
      disqualifyIf: "They need a lane we don't ship, or they want retail single units through the wholesale desk.",
      urgentOverride: true,
    };
    base.touches = [
      {
        delay: "Immediate",
        channel: "Email",
        subject: "Your Field & Parcel note about {{request}}",
        body: "Hi {{first_name}} — thanks for writing {{business}} about {{request}}.\n\nPlease reply with the shop address, whether you can approve the purchase order, and the week you need it in hand.\n\nIf an event is inside five days, say URGENT and a person will check stock today.\n\n— {{business}}",
      },
      {
        delay: "Day 2",
        channel: "Email",
        subject: "How wholesale pricing works",
        body: "Hi {{first_name}}, wholesale price depends on the case count, not a single lowest number. Send the SKUs and quantities and we'll reply with a real order sheet for {{request}}.\n\n— {{business}}",
      },
      {
        delay: "Day 5",
        channel: "Email",
        subject: "Leave this order open?",
        body: "Hi {{first_name}}, we haven't heard back about {{request}}. We'll close the request unless you still want an order sheet this month.\n\n— {{business}}",
      },
    ];
    base.stopRules =
      "Stop if they place the order, decline, or after touch 3. Event deadlines inside five days go to a person who can see inventory.";
    return base;
  }
  if (scenarioId === "b2b") {
    base.businessName = "Calder & Bright";
    base.offer = "Monthly bookkeeping for owner-led firms";
    base.serviceArea = "US firms we can serve remotely";
    base.rules = {
      budgetMinimum: "Monthly engagements from $750",
      timeline: "A start this quarter",
      mustBeDecisionMaker: true,
      serviceAreaRequired: true,
      disqualifyIf: "They need a one-off forensic audit, or they want us to take payroll login before an engagement is signed.",
      urgentOverride: true,
    };
    base.touches = [
      {
        delay: "Immediate",
        channel: "Email",
        subject: "Calder & Bright received your note",
        body: "Hi {{first_name}} — this is {{business}}. We got your request about {{request}}.\n\nReply with who signs the engagement, the month you want to start, and whether the company is in the US. We don't ask for bank or payroll logins by email.\n\nIf payroll or a filing is inside the next three days, call the office and say urgent.\n\n— {{business}}",
      },
      {
        delay: "Day 2",
        channel: "Email",
        subject: "What we need before a monthly fee",
        body: "Hi {{first_name}}, a monthly fee for {{request}} depends on entity count and transaction volume. Send those two facts and we'll propose a fit, or tell you if we're not the right firm.\n\n— {{business}}",
      },
      {
        delay: "Day 5",
        channel: "Email",
        subject: "Should we close this?",
        body: "Hi {{first_name}}, we'll close the inquiry on {{request}} if we don't hear back. A reply with entity count and a start month is enough to reopen it.\n\n— {{business}}",
      },
    ];
    base.stopRules =
      "Stop when a scoping call is booked, they decline, the note turns hostile, or touch 3 is sent. Never continue a sequence after someone mentions a lawyer or a missed payroll.";
    return base;
  }
  base.businessName = "";
  base.offer = "";
  base.serviceArea = "";
  base.rules = {
    budgetMinimum: "Name the smallest job you will accept",
    timeline: "Name the timing you can actually meet",
    mustBeDecisionMaker: true,
    serviceAreaRequired: true,
    disqualifyIf: "Name the requests you will politely decline.",
    urgentOverride: true,
  };
  base.touches = [
    {
      delay: "Immediate",
      channel: "Email",
      subject: "We received your note about {{request}}",
      body: "Hi {{first_name}} — this is {{business}}. Thank you for the note about {{request}}.\n\nPlease reply with where the work is, whether you can approve it, and the week you need to start. Our offer is {{offer}}, and we serve {{area}}.\n\nIf this is urgent, say so in the reply and a person will take over.\n\n— {{business}}",
    },
    {
      delay: "Day 2",
      channel: "Email",
      subject: "What we need before we talk price",
      body: "Hi {{first_name}}, price for {{request}} depends on the facts, not a cheapest-package list. Reply with the details a real quote needs and we'll tell you the next step, or tell you if we are not the right fit.\n\n— {{business}}",
    },
    {
      delay: "Day 5",
      channel: "Email",
      subject: "Close the loop?",
      body: "Hi {{first_name}}, we will close this note about {{request}} unless you still want to continue. A short reply is enough.\n\n— {{business}}",
    },
  ];
  base.stopRules =
    "Stop the sequence if they book, decline, become hostile, or after the third touch. Urgent requests go to a person instead of waiting for touch 2.";
  return base;
}

export function flowStamp(data: Workshop2Data): string {
  return JSON.stringify({
    budgetMinimum: data.rules.budgetMinimum.trim(),
    timeline: data.rules.timeline.trim(),
    mustBeDecisionMaker: data.rules.mustBeDecisionMaker,
    serviceAreaRequired: data.rules.serviceAreaRequired,
    disqualifyIf: data.rules.disqualifyIf.trim(),
    urgentOverride: data.rules.urgentOverride,
    bodies: data.touches.map((touch) => touch.body.trim()),
  });
}

export function fillTemplate(body: string, lead: SimLead, data: Workshop2Data): string {
  return body
    .replaceAll("{{business}}", data.businessName.trim() || "your company")
    .replaceAll("{{offer}}", data.offer.trim() || "your offer")
    .replaceAll("{{first_name}}", lead.firstName)
    .replaceAll("{{request}}", lead.request)
    .replaceAll("{{area}}", data.serviceArea.trim() || "your service area");
}

export function simulateLead(data: Workshop2Data, lead: SimLead): SimResult {
  const rules = data.rules;
  if (lead.traits.hostile) {
    return {
      outcome: "escalate",
      title: "A person replies. The sequence stops.",
      reason:
        "Hostile language, legal threats, or a safety emergency never stay in an automated follow-up. Touch 2 and touch 3 do not send.",
      sendTouches: [],
      humanTask: "A named person replies today. Do not send the three-touch sequence.",
    };
  }
  if (lead.traits.wrongService) {
    return {
      outcome: "disqualify",
      title: "Polite no",
      reason: `Your decline rule: ${rules.disqualifyIf.trim() || "This request is outside the offer."} The follow-up sequence does not start.`,
      sendTouches: [],
      decline: `Hi ${lead.firstName}, thanks for thinking of ${data.businessName || "us"}. ${rules.disqualifyIf.trim() || "This request is outside what we do."} If that changes, reply and a person will take another look.`,
    };
  }
  if (rules.serviceAreaRequired && !lead.traits.inArea) {
    return {
      outcome: "disqualify",
      title: "Outside the service area",
      reason: `You require the service area (${data.serviceArea || "the area you named"}). ${lead.firstName} is outside it, so the sequence stops after one clear note.`,
      sendTouches: [],
      decline: `Hi ${lead.firstName}, thanks for the note about ${lead.request}. We currently serve ${data.serviceArea || "a limited area"}, so we are not the right company for this one. ${rules.disqualifyIf.trim()}`,
    };
  }
  if (lead.traits.urgent && rules.urgentOverride) {
    return {
      outcome: "escalate",
      title: "Urgent handoff",
      reason:
        "Your urgent override is on. Touch 1 tells them a person is taking it. Touches 2 and 3 stay off unless nobody from the team makes contact.",
      sendTouches: [0],
      humanTask: `Call ${lead.firstName} now about ${lead.request}. Do not leave this in the slow sequence.`,
    };
  }
  if (lead.traits.priceOnly && !lead.traits.budgetOk) {
    return {
      outcome: "nurture",
      title: "Price shopper — stay useful, don't race downhill",
      reason: `They asked for a cheapest price and do not clear “${rules.budgetMinimum || "your budget rule"}”. Touch 1 does not drop a discount. Later touches ask for the facts that change price, then close the loop.`,
      sendTouches: [0, 1, 2],
    };
  }
  const decisionOk = !rules.mustBeDecisionMaker || lead.traits.decisionMaker;
  if (lead.traits.budgetOk && lead.traits.timelineOk && decisionOk && lead.traits.inArea) {
    const urgentNote =
      lead.traits.urgent && !rules.urgentOverride
        ? " You turned the urgent override off, so this emergency is treated as a normal qualified lead. Turn the override on if same-day problems should ring a person instead."
        : "";
    return {
      outcome: "book",
      title: "Qualified — invite the next step",
      reason: `Budget, timing, and fit match the rules you wrote.${urgentNote} Touch 1 proposes a concrete next step. Touches 2 and 3 send only if they have not booked.`,
      sendTouches: [0, 1, 2],
    };
  }
  const missing: string[] = [];
  if (!lead.traits.budgetOk) missing.push("budget");
  if (!lead.traits.timelineOk) missing.push("timing");
  if (!decisionOk) missing.push("a person who can approve");
  return {
    outcome: "nurture",
    title: "Not enough to book yet",
    reason: `Missing: ${missing.join(", ") || "a clear next step"}. The sequence asks for that instead of pushing a hard close. Your timeline rule is “${rules.timeline}”.`,
    sendTouches: [0, 1, 2],
  };
}

export interface KbEntry {
  question: string;
  answer: string;
}

export interface Workshop3Data {
  routes: Record<string, Partial<SupportRoute>>;
  kb: KbEntry[];
  aiHandles: string;
  humanHandles: string;
  neverSay: string;
  tone: string;
  refundThreshold: string;
  playbookName: string;
}

export function emptyWorkshop3(): Workshop3Data {
  return {
    routes: {},
    kb: [
      { question: "", answer: "" },
      { question: "", answer: "" },
      { question: "", answer: "" },
    ],
    aiHandles: "",
    humanHandles: "",
    neverSay: "",
    tone: "",
    refundThreshold: "",
    playbookName: "",
  };
}

export function sampleKnowledge(): Pick<Workshop3Data, "kb" | "aiHandles" | "humanHandles" | "neverSay" | "tone" | "refundThreshold" | "playbookName"> {
  return {
    playbookName: "Maple Street customer desk",
    refundThreshold: "$200",
    tone: "Calm, brief, and specific. Use the customer's name. Do not call them valued customer. Sign with a real first name.",
    aiHandles:
      "Hours, service area, how to book, resending an existing invoice to the email already on file, and published payment-plan terms copied from the knowledge base.",
    humanHandles:
      "Refunds over the threshold, any mention of a lawyer or a review threat, safety issues, repeat no-shows, price exceptions, and anything not written in the knowledge base.",
    neverSay:
      "Do not invent warranties, do not admit legal fault, do not offer a discount to make someone go away, and do not promise an arrival time the schedule cannot keep.",
    kb: [
      {
        question: "What are your Saturday hours?",
        answer: "The office is open Saturday 8am to noon for calls and pickups. Technicians run scheduled jobs only. We are closed Sunday.",
      },
      {
        question: "Do you offer payment plans?",
        answer:
          "Replacements over $1,200 can be split into three monthly payments through our published financing partner. We do not offer in-house credit. The partner sets approval. Staff may not quote an interest rate.",
      },
      {
        question: "What is your warranty?",
        answer: "Labor is warranted for one year. Manufacturer parts follow the manufacturer's warranty. We do not extend either in writing or in chat.",
      },
    ],
  };
}

export interface SopStep {
  id: string;
  type: "trigger" | "ai" | "human" | "action";
  title: string;
  detail: string;
  tool: string;
}

export interface Workshop4Data {
  processName: string;
  processGoal: string;
  platform: "zapier" | "make" | "n8n" | "other";
  platformNote: string;
  steps: SopStep[];
}

export const STEP_TYPES: { id: SopStep["type"]; label: string; hint: string }[] = [
  { id: "trigger", label: "Trigger", hint: "The event that starts the workflow" },
  { id: "ai", label: "AI step", hint: "Draft, extract, classify, or rewrite" },
  { id: "human", label: "Human check", hint: "A person approves, edits, or stops" },
  { id: "action", label: "Final action", hint: "Send, file, create a task, or update a record" },
];

export function emptyStep(type: SopStep["type"] = "trigger"): SopStep {
  return { id: `step-${Math.random().toString(36).slice(2, 8)}`, type, title: "", detail: "", tool: "" };
}

export function emptyWorkshop4(): Workshop4Data {
  return {
    processName: "",
    processGoal: "",
    platform: "zapier",
    platformNote: "",
    steps: [
      emptyStep("trigger"),
      emptyStep("ai"),
      emptyStep("human"),
      emptyStep("action"),
    ],
  };
}

export function sampleWorkshop4(): Workshop4Data {
  return {
    processName: "Same-day quote email from technician notes",
    processGoal: "Send a quote the same day without the owner retyping the technician's notes, and without inventing a price.",
    platform: "zapier",
    platformNote: "The office manager already lives in Zapier. Make and n8n can wait. We will not change platforms during this build.",
    steps: [
      {
        id: "s1",
        type: "trigger",
        title: "Technician marks the job ready to quote",
        detail: "A form in the job system is submitted with customer name, address, raw notes, and the price the technician and owner agreed.",
        tool: "Job form",
      },
      {
        id: "s2",
        type: "ai",
        title: "Draft the quote email",
        detail: "The model turns the notes into the quote format from Workshop 1. If the price field is empty it must write [MISSING] and stop short of a finished quote.",
        tool: "AI step inside the automation",
      },
      {
        id: "s3",
        type: "human",
        title: "Office manager approves the draft",
        detail: "Denise checks scope, price, and exclusions. She edits or rejects. For the first 20 quotes this check is required every time.",
        tool: "Email approval or Slack",
      },
      {
        id: "s4",
        type: "action",
        title: "Send and file",
        detail: "On approval, send the email to the customer and store the sent copy on the job. If rejected, assign the job back to the owner with the editor's note.",
        tool: "Email plus the job folder",
      },
    ],
  };
}

export function workshop4Markdown(data: Workshop4Data): string {
  const platform = data.platform === "other" ? "Other" : data.platform === "n8n" ? "n8n" : data.platform === "make" ? "Make" : "Zapier";
  const lines = [
    `# Automation spec: ${data.processName.trim()}`,
    ``,
    data.processGoal.trim(),
    ``,
    `Platform: ${platform}`,
    data.platformNote.trim(),
    ``,
    `## Steps`,
  ];
  data.steps.forEach((step, index) => {
    const label = STEP_TYPES.find((item) => item.id === step.type)?.label ?? step.type;
    lines.push(``, `### ${index + 1}. ${label} — ${step.title.trim()}`, step.detail.trim(), step.tool.trim() ? `Tool: ${step.tool.trim()}` : "");
  });
  return lines.filter((line) => line !== "").join("\n");
}

export const VOICE_TRAITS = [
  "Plain-spoken",
  "Warm but brief",
  "Specific",
  "Calm under pressure",
  "Direct about price",
  "Neighborly",
  "Precise",
  "Dry humor",
  "Formal",
  "Reassuring",
] as const;

export interface CalendarPiece {
  day: string;
  channel: string;
  piece: string;
}

export interface Workshop5Data {
  businessName: string;
  traits: string[];
  wordsUse: string;
  wordsAvoid: string;
  proof: string;
  ownerLine: string;
  reviews: { five: string; mixed: string; critical: string };
  sourceStory: string;
  calendar: CalendarPiece[];
}

export const CALENDAR_SLOTS: { day: string; channel: string }[] = [
  { day: "Monday", channel: "Email to customers" },
  { day: "Tuesday", channel: "Short social post" },
  { day: "Wednesday", channel: "FAQ or short answer" },
  { day: "Thursday", channel: "Owner note" },
  { day: "Friday", channel: "Review request" },
];

export function emptyCalendar(): CalendarPiece[] {
  return CALENDAR_SLOTS.map((slot) => ({ ...slot, piece: "" }));
}

export function emptyWorkshop5(): Workshop5Data {
  return {
    businessName: "",
    traits: [],
    wordsUse: "",
    wordsAvoid: "",
    proof: "",
    ownerLine: "",
    reviews: { five: "", mixed: "", critical: "" },
    sourceStory: "",
    calendar: emptyCalendar(),
  };
}

export function draftReviews(data: Workshop5Data): Workshop5Data["reviews"] {
  const business = data.businessName.trim() || "we";
  const traits = data.traits.slice(0, 3).join(", ") || "plain-spoken";
  const avoid = data.wordsAvoid.trim() || "empty praise";
  const line = data.ownerLine.trim();
  return {
    five: `Thank you for naming what happened. We're glad the work held up. ${line ? line : `${business} will keep doing the job the way we described it.`} If a neighbor asks, you're welcome to point them to us — no script required.`,
    mixed: `Thank you for writing this down. The part that missed the mark matters, and we want the specific detail offline so we don't guess in public. Please call or email the office and ask for the owner. We won't argue the facts here. Voice we're aiming for: ${traits}.`,
    critical: `We're sorry this was your experience. The public thread is the wrong place to sort the details, and we won't offer a refund or an excuse here. Please contact the owner directly so a person can look at the job. We don't use phrases like “${avoid.split(/[,.]/)[0]?.trim() || "valued customer"}”.`,
  };
}

export function draftCalendar(data: Workshop5Data): CalendarPiece[] {
  const story = data.sourceStory.trim();
  const business = data.businessName.trim() || "the company";
  const line = data.ownerLine.trim();
  const first = story.split(/(?<=\.)\s+/)[0] || story;
  return [
    {
      day: "Monday",
      channel: "Email to customers",
      piece: `Subject: A job worth telling plainly\n\n${first}\n\nThat's the whole story. If you are staring at a similar problem, reply and we'll tell you whether we are the right company. — ${business}`,
    },
    {
      day: "Tuesday",
      channel: "Short social post",
      piece: `${first} No invented drama. If you want the practical version, it's the same way we talk on the phone. ${business}.`,
    },
    {
      day: "Wednesday",
      channel: "FAQ or short answer",
      piece: `Question this story answers: what actually happens when a customer is in this spot?\n\nAnswer, using only the story: ${story}\n\nIf a fact is not in the story, it does not go in the FAQ.`,
    },
    {
      day: "Thursday",
      channel: "Owner note",
      piece: line
        ? `${line}\n\nThe story behind that sentence: ${first}`
        : `Write the sentence only the owner would say, then attach it to this story: ${first}`,
    },
    {
      day: "Friday",
      channel: "Review request",
      piece: `Note to the customer in the story, after the work is done and paid: thank them for the specific outcome, and ask whether they would be willing to describe it in a review. Do not offer a discount for the review. ${business}.`,
    },
  ];
}

export interface CheckItem {
  id: string;
  phase: "30" | "60" | "90";
  text: string;
  owner: string;
  doneWhen: string;
}

export interface Workshop6Data {
  companyName: string;
  policyOwner: string;
  approvedTools: string;
  neverPaste: string;
  humanReview: string;
  mistakePath: string;
  teamPromise: string;
  items: CheckItem[];
}

export function emptyWorkshop6(): Workshop6Data {
  return {
    companyName: "",
    policyOwner: "",
    approvedTools: "",
    neverPaste: "",
    humanReview: "",
    mistakePath: "",
    teamPromise: "",
    items: [],
  };
}

export function defaultRollout(company: string, focusTask: string, owner: string): CheckItem[] {
  const who = owner.trim() || "The workflow owner";
  const task = focusTask.trim() || "the first workflow from the time-leak audit";
  const name = company.trim() || "the company";
  return [
    {
      id: "d30-1",
      phase: "30",
      text: `Run “${task}” with one person and a human check on every output.`,
      owner: who,
      doneWhen: "Ten real runs are logged, with edits noted.",
    },
    {
      id: "d30-2",
      phase: "30",
      text: `Read the one-page AI policy out loud with the people who will use it at ${name}.`,
      owner: who,
      doneWhen: "Each person knows what they must never paste and who to tell when a draft is wrong.",
    },
    {
      id: "d30-3",
      phase: "30",
      text: "Turn on the lead first-reply or the support escalation list — one of them, not both, unless the team is larger than five.",
      owner: who,
      doneWhen: "The chosen workflow has an owner and a stop rule.",
    },
    {
      id: "d60-1",
      phase: "60",
      text: "Build the SOP blueprint in the no-code tool you chose. Keep the human check.",
      owner: who,
      doneWhen: "The automation runs on real triggers, not a demo row.",
    },
    {
      id: "d60-2",
      phase: "60",
      text: "Start the review-response habit using the three templates, with the owner approving them for two weeks.",
      owner: who,
      doneWhen: "Every new public review in the period has a reply, or a written reason it is waiting.",
    },
    {
      id: "d60-3",
      phase: "60",
      text: "Add the Friday scoreboard: hours, cycle time, and customer-facing mistakes.",
      owner: who,
      doneWhen: "Two Fridays in a row have numbers, including zeros.",
    },
    {
      id: "d90-1",
      phase: "90",
      text: "Keep, fix, or stop each workflow based on the scoreboard. Do not add a new tool in the same week.",
      owner: who,
      doneWhen: "Each workflow has a written keep, fix, or stop decision.",
    },
    {
      id: "d90-2",
      phase: "90",
      text: "Name the next bottleneck only after the first one is stable.",
      owner: who,
      doneWhen: "The not-now list exists, and the next workflow is a single sentence.",
    },
  ];
}

export function sampleWorkshop6(): Workshop6Data {
  const items = defaultRollout("Maple Street Plumbing", "Rewrite estimate notes into a quote email", "Denise Alvarez");
  return {
    companyName: "Maple Street Plumbing",
    policyOwner: "Denise Alvarez",
    approvedTools: "ChatGPT Business with training off, and Zapier for the quote draft. Personal free chat accounts are not approved for customer work.",
    neverPaste:
      "Card numbers, bank logins, full tax returns, employee pay details, customer passwords, anything about a child, and unreleased financials. Redact names when the name is not required for the draft.",
    humanReview:
      "Any customer-facing message for the first 30 days, every quote price, every refund, every public review response, and any output the model flagged with [MISSING].",
    mistakePath:
      "Slack the owner of the workflow the same day, pull the message if it has not been relied on, and write one line on what the prompt or the human check missed.",
    teamPromise:
      "AI drafts the repetitive parts. People still own price, safety, and relationships. Nobody's job is quietly replaced by a tool in this 90-day window.",
    items,
  };
}

export interface PlaybookBlock {
  label: string;
  text: string;
}

export interface PlaybookSection {
  id: string;
  kicker: string;
  title: string;
  paragraphs: string[];
  bullets: string[];
  blocks: PlaybookBlock[];
}

export interface Playbook {
  businessName: string;
  ownerName: string;
  sections: PlaybookSection[];
  gaps: ReturnType<typeof completionGaps>;
  ready: boolean;
}

function asObject(data: unknown): Record<string, unknown> | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  return data as Record<string, unknown>;
}

export function coerceWorkshop1(data: unknown): Workshop1Data {
  const empty = emptyWorkshop1();
  const source = asObject(data);
  if (!source) return empty;
  const prompt = asObject(source.prompt);
  const tasks = Array.isArray(source.tasks) ? source.tasks : [];
  const output = source.outputType;
  return {
    businessName: typeof source.businessName === "string" ? source.businessName : "",
    tasks: [0, 1, 2].map((index) => {
      const task = asObject(tasks[index]);
      return {
        name: typeof task?.name === "string" ? task.name : "",
        owner: typeof task?.owner === "string" ? task.owner : "",
        minutes: numberOr(task?.minutes, 0),
        timesPerWeek: numberOr(task?.timesPerWeek, 0),
        hourlyRate: numberOr(task?.hourlyRate, 0),
        pain: numberOr(task?.pain, 3),
      };
    }),
    focusTask: numberOr(source.focusTask, 0),
    prompt: {
      role: typeof prompt?.role === "string" ? prompt.role : "",
      context: typeof prompt?.context === "string" ? prompt.context : "",
      task: typeof prompt?.task === "string" ? prompt.task : "",
      inputs: typeof prompt?.inputs === "string" ? prompt.inputs : "",
      steps: typeof prompt?.steps === "string" ? prompt.steps : "",
      outputFormat: typeof prompt?.outputFormat === "string" ? prompt.outputFormat : "",
      constraints: typeof prompt?.constraints === "string" ? prompt.constraints : "",
    },
    sampleInput: typeof source.sampleInput === "string" ? source.sampleInput : "",
    outputType: output === "checklist" || output === "sop" || output === "brief" || output === "email" ? output : "email",
    testRan: source.testRan === true,
  };
}

function numberOr(value: unknown, fallback: number): number {
  const number = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  return Number.isFinite(number) ? number : fallback;
}

export function coerceWorkshop2(data: unknown): Workshop2Data {
  const empty = emptyWorkshop2();
  const source = asObject(data);
  if (!source) return empty;
  const rules = asObject(source.rules);
  const touches = Array.isArray(source.touches) ? source.touches : [];
  const scenario = source.scenarioId;
  const tested = Array.isArray(source.scenariosTested) ? source.scenariosTested : [];
  return {
    scenarioId:
      scenario === "home" || scenario === "agency" || scenario === "ecommerce" || scenario === "b2b" || scenario === "custom"
        ? scenario
        : "custom",
    businessName: typeof source.businessName === "string" ? source.businessName : "",
    offer: typeof source.offer === "string" ? source.offer : "",
    serviceArea: typeof source.serviceArea === "string" ? source.serviceArea : "",
    rules: {
      budgetMinimum: typeof rules?.budgetMinimum === "string" ? rules.budgetMinimum : "",
      timeline: typeof rules?.timeline === "string" ? rules.timeline : "",
      mustBeDecisionMaker: rules?.mustBeDecisionMaker !== false,
      serviceAreaRequired: rules?.serviceAreaRequired !== false,
      disqualifyIf: typeof rules?.disqualifyIf === "string" ? rules.disqualifyIf : "",
      urgentOverride: rules?.urgentOverride !== false,
    },
    touches: [0, 1, 2].map((index) => {
      const touch = asObject(touches[index]);
      return {
        delay: typeof touch?.delay === "string" && touch.delay ? touch.delay : empty.touches[index].delay,
        channel: typeof touch?.channel === "string" ? touch.channel : "",
        subject: typeof touch?.subject === "string" ? touch.subject : "",
        body: typeof touch?.body === "string" ? touch.body : "",
      };
    }),
    stopRules: typeof source.stopRules === "string" ? source.stopRules : "",
    scenariosTested: tested
      .map((item) => {
        const row = asObject(item);
        if (!row || typeof row.id !== "string" || typeof row.stamp !== "string") return null;
        return { id: row.id, stamp: row.stamp };
      })
      .filter((item): item is ScenarioTest => !!item),
  };
}

export function coerceWorkshop3(data: unknown): Workshop3Data {
  const empty = emptyWorkshop3();
  const source = asObject(data);
  if (!source) return empty;
  const routesIn = asObject(source.routes) ?? {};
  const routes: Workshop3Data["routes"] = {};
  for (const [id, value] of Object.entries(routesIn)) {
    const row = asObject(value);
    if (!row) continue;
    const category = row.category;
    routes[id] = {
      route: row.route === "ai" || row.route === "human" ? row.route : undefined,
      category: SUPPORT_CATEGORIES.some((item) => item.id === category) ? (category as SupportCategory) : undefined,
    };
  }
  const kbIn = Array.isArray(source.kb) ? source.kb : [];
  const kb = kbIn
    .map((item) => {
      const row = asObject(item);
      if (!row) return null;
      return {
        question: typeof row.question === "string" ? row.question : "",
        answer: typeof row.answer === "string" ? row.answer : "",
      };
    })
    .filter((item): item is KbEntry => !!item);
  return {
    routes,
    kb: kb.length ? kb : empty.kb,
    aiHandles: typeof source.aiHandles === "string" ? source.aiHandles : "",
    humanHandles: typeof source.humanHandles === "string" ? source.humanHandles : "",
    neverSay: typeof source.neverSay === "string" ? source.neverSay : "",
    tone: typeof source.tone === "string" ? source.tone : "",
    refundThreshold: typeof source.refundThreshold === "string" ? source.refundThreshold : "",
    playbookName: typeof source.playbookName === "string" ? source.playbookName : "",
  };
}

export function coerceWorkshop4(data: unknown): Workshop4Data {
  const empty = emptyWorkshop4();
  const source = asObject(data);
  if (!source) return empty;
  const platform = source.platform;
  const stepsIn = Array.isArray(source.steps) ? source.steps : [];
  const steps = stepsIn
    .map((item) => {
      const row = asObject(item);
      if (!row) return null;
      const type = row.type;
      if (type !== "trigger" && type !== "ai" && type !== "human" && type !== "action") return null;
      return {
        id: typeof row.id === "string" ? row.id : emptyStep(type).id,
        type,
        title: typeof row.title === "string" ? row.title : "",
        detail: typeof row.detail === "string" ? row.detail : "",
        tool: typeof row.tool === "string" ? row.tool : "",
      };
    })
    .filter((item): item is SopStep => !!item);
  return {
    processName: typeof source.processName === "string" ? source.processName : "",
    processGoal: typeof source.processGoal === "string" ? source.processGoal : "",
    platform: platform === "make" || platform === "n8n" || platform === "other" || platform === "zapier" ? platform : "zapier",
    platformNote: typeof source.platformNote === "string" ? source.platformNote : "",
    steps: steps.length ? steps : empty.steps,
  };
}

export function coerceWorkshop5(data: unknown): Workshop5Data {
  const empty = emptyWorkshop5();
  const source = asObject(data);
  if (!source) return empty;
  const reviews = asObject(source.reviews);
  const traits = Array.isArray(source.traits) ? source.traits.filter((item): item is string => typeof item === "string") : [];
  const calendarIn = Array.isArray(source.calendar) ? source.calendar : [];
  const calendar = empty.calendar.map((slot, index) => {
    const row = asObject(calendarIn[index]);
    return {
      day: typeof row?.day === "string" && row.day ? row.day : slot.day,
      channel: typeof row?.channel === "string" && row.channel ? row.channel : slot.channel,
      piece: typeof row?.piece === "string" ? row.piece : "",
    };
  });
  return {
    businessName: typeof source.businessName === "string" ? source.businessName : "",
    traits,
    wordsUse: typeof source.wordsUse === "string" ? source.wordsUse : "",
    wordsAvoid: typeof source.wordsAvoid === "string" ? source.wordsAvoid : "",
    proof: typeof source.proof === "string" ? source.proof : "",
    ownerLine: typeof source.ownerLine === "string" ? source.ownerLine : "",
    reviews: {
      five: typeof reviews?.five === "string" ? reviews.five : "",
      mixed: typeof reviews?.mixed === "string" ? reviews.mixed : "",
      critical: typeof reviews?.critical === "string" ? reviews.critical : "",
    },
    sourceStory: typeof source.sourceStory === "string" ? source.sourceStory : "",
    calendar,
  };
}

export function coerceWorkshop6(data: unknown): Workshop6Data {
  const empty = emptyWorkshop6();
  const source = asObject(data);
  if (!source) return empty;
  const itemsIn = Array.isArray(source.items) ? source.items : [];
  const items = itemsIn
    .map((item) => {
      const row = asObject(item);
      if (!row) return null;
      const phase = row.phase;
      if (phase !== "30" && phase !== "60" && phase !== "90") return null;
      return {
        id: typeof row.id === "string" ? row.id : `item-${phase}`,
        phase,
        text: typeof row.text === "string" ? row.text : "",
        owner: typeof row.owner === "string" ? row.owner : "",
        doneWhen: typeof row.doneWhen === "string" ? row.doneWhen : "",
      };
    })
    .filter((item): item is CheckItem => !!item);
  return {
    companyName: typeof source.companyName === "string" ? source.companyName : empty.companyName,
    policyOwner: typeof source.policyOwner === "string" ? source.policyOwner : "",
    approvedTools: typeof source.approvedTools === "string" ? source.approvedTools : "",
    neverPaste: typeof source.neverPaste === "string" ? source.neverPaste : "",
    humanReview: typeof source.humanReview === "string" ? source.humanReview : "",
    mistakePath: typeof source.mistakePath === "string" ? source.mistakePath : "",
    teamPromise: typeof source.teamPromise === "string" ? source.teamPromise : "",
    items,
  };
}

export interface Validation {
  ok: boolean;
  errors: string[];
}

function fail(errors: string[]): Validation {
  return { ok: errors.length === 0, errors };
}

function needText(value: unknown, min: number, max: number, label: string, errors: string[]): string {
  if (typeof value !== "string" || value.trim().length < min) {
    errors.push(`${label} needs at least ${min} characters.`);
    return "";
  }
  if (value.trim().length > max) errors.push(`${label} is too long.`);
  return value.trim();
}

export function validateWorkshop1(data: unknown): Validation {
  const errors: string[] = [];
  const draft = coerceWorkshop1(data);
  needText(draft.businessName, 2, 80, "Business name", errors);
  if (draft.tasks.length !== 3) errors.push("Enter exactly three tasks.");
  draft.tasks.forEach((task, index) => {
    const label = `Task ${index + 1}`;
    needText(task.name, 3, 120, `${label} name`, errors);
    needText(task.owner, 2, 80, `${label} owner`, errors);
    if (!(task.minutes >= 1 && task.minutes <= 600)) errors.push(`${label}: minutes per occurrence should be between 1 and 600.`);
    if (!(task.timesPerWeek >= 1 && task.timesPerWeek <= 200)) errors.push(`${label}: times per week should be between 1 and 200.`);
    if (!(task.hourlyRate >= 1 && task.hourlyRate <= 2000)) errors.push(`${label}: put a real hourly rate between $1 and $2,000.`);
    if (!Number.isInteger(task.pain) || task.pain < 1 || task.pain > 5) errors.push(`${label}: pain should be a whole number from 1 to 5.`);
  });
  if (!Number.isInteger(draft.focusTask) || draft.focusTask < 0 || draft.focusTask > 2) {
    errors.push("Choose which task the prompt is for.");
  }
  const quality = promptQuality(draft.prompt);
  if (quality.score < 5) {
    quality.checks.filter((check) => !check.ok).forEach((check) => errors.push(`Prompt check: ${check.label}.`));
  }
  needText(draft.sampleInput, 20, 5000, "Sample input", errors);
  if (draft.testRan !== true) errors.push("Run the prompt test before you submit.");
  return fail(errors);
}

export function validateWorkshop2(data: unknown): Validation {
  const errors: string[] = [];
  const draft = coerceWorkshop2(data);
  needText(draft.businessName, 2, 80, "Business name", errors);
  needText(draft.offer, 8, 200, "Offer", errors);
  needText(draft.serviceArea, 2, 160, "Service area", errors);
  needText(draft.rules.budgetMinimum, 3, 200, "Budget rule", errors);
  needText(draft.rules.timeline, 3, 200, "Timeline rule", errors);
  needText(draft.rules.disqualifyIf, 10, 400, "Decline rule", errors);
  if (draft.touches.length !== 3) errors.push("Write all three touches.");
  draft.touches.forEach((touch, index) => {
    needText(touch.delay, 2, 40, `Touch ${index + 1} timing`, errors);
    needText(touch.channel, 3, 40, `Touch ${index + 1} channel`, errors);
    needText(touch.subject, 6, 140, `Touch ${index + 1} subject`, errors);
    needText(touch.body, 60, 2000, `Touch ${index + 1} message`, errors);
  });
  needText(draft.stopRules, 20, 600, "Stop rules", errors);
  const stamp = flowStamp(draft);
  const tested = new Set(draft.scenariosTested.filter((item) => item.stamp === stamp).map((item) => item.id));
  if (!tested.has("urgent") || !tested.has("price")) {
    errors.push("Run the simulator on the urgent lead and the price shopper after your latest edits.");
  }
  return fail(errors);
}

export function validateWorkshop3Shape(data: unknown): Validation {
  const errors: string[] = [];
  const draft = coerceWorkshop3(data);
  needText(draft.playbookName, 3, 80, "Playbook name", errors);
  for (const item of SUPPORT_CASES) {
    const route = draft.routes[item.id];
    if (!route?.route) errors.push(`Choose AI or human for “${item.subject}”.`);
    if (!route?.category || !SUPPORT_CATEGORIES.some((category) => category.id === route.category)) {
      errors.push(`Choose a category for “${item.subject}”.`);
    }
  }
  const filled = draft.kb.filter((entry) => entry.question.trim() && entry.answer.trim());
  if (filled.length < 3) errors.push("Write at least three knowledge-base answers.");
  filled.forEach((entry, index) => {
    needText(entry.question, 8, 200, `FAQ ${index + 1} question`, errors);
    needText(entry.answer, 40, 1200, `FAQ ${index + 1} answer`, errors);
  });
  needText(draft.aiHandles, 20, 800, "What AI handles", errors);
  needText(draft.humanHandles, 20, 800, "What a human handles", errors);
  needText(draft.neverSay, 15, 800, "Never-say list", errors);
  needText(draft.tone, 15, 400, "Tone", errors);
  needText(draft.refundThreshold, 1, 40, "Refund threshold", errors);
  return fail(errors);
}

export function validateWorkshop4(data: unknown): Validation {
  const errors: string[] = [];
  const draft = coerceWorkshop4(data);
  needText(draft.processName, 3, 120, "Process name", errors);
  needText(draft.processGoal, 20, 500, "Process goal", errors);
  needText(draft.platformNote, 10, 400, "Why this tool", errors);
  if (!["zapier", "make", "n8n", "other"].includes(draft.platform)) errors.push("Choose a tool.");
  if (draft.steps.length < 4) errors.push("Map at least four steps.");
  const types = new Set(draft.steps.map((step) => step.type));
  for (const required of ["trigger", "ai", "human", "action"] as const) {
    if (!types.has(required)) {
      const label = STEP_TYPES.find((item) => item.id === required)?.label;
      errors.push(`Add a ${label} step.`);
    }
  }
  draft.steps.forEach((step, index) => {
    needText(step.title, 3, 140, `Step ${index + 1} title`, errors);
    needText(step.detail, 15, 800, `Step ${index + 1} detail`, errors);
  });
  return fail(errors);
}

export function validateWorkshop5(data: unknown): Validation {
  const errors: string[] = [];
  const draft = coerceWorkshop5(data);
  needText(draft.businessName, 2, 80, "Business name", errors);
  const traits = draft.traits.map((trait) => trait.trim()).filter(Boolean);
  if (traits.length < 2) errors.push("Choose at least two voice traits.");
  needText(draft.wordsUse, 8, 400, "Words you use", errors);
  needText(draft.wordsAvoid, 8, 400, "Words you avoid", errors);
  needText(draft.proof, 20, 600, "Proof you can repeat", errors);
  needText(draft.ownerLine, 15, 240, "A sentence only the owner would say", errors);
  needText(draft.reviews.five, 80, 1200, "Five-star reply", errors);
  needText(draft.reviews.mixed, 80, 1200, "Mixed review reply", errors);
  needText(draft.reviews.critical, 80, 1200, "Critical review reply", errors);
  needText(draft.sourceStory, 80, 2000, "Customer story or FAQ", errors);
  if (draft.calendar.length !== 5) errors.push("The week needs five pieces.");
  draft.calendar.forEach((piece) => {
    needText(piece.piece, 40, 1500, `${piece.day} ${piece.channel}`, errors);
  });
  return fail(errors);
}

export function validateWorkshop6(data: unknown): Validation {
  const errors: string[] = [];
  const draft = coerceWorkshop6(data);
  needText(draft.companyName, 2, 80, "Company name", errors);
  needText(draft.policyOwner, 2, 80, "Policy owner", errors);
  needText(draft.approvedTools, 8, 600, "Approved tools", errors);
  needText(draft.neverPaste, 20, 800, "What never gets pasted", errors);
  needText(draft.humanReview, 20, 800, "What needs a human", errors);
  needText(draft.mistakePath, 20, 800, "How mistakes get reported", errors);
  needText(draft.teamPromise, 20, 600, "Promise to the team", errors);
  for (const phase of ["30", "60", "90"] as const) {
    const items = draft.items.filter((item) => item.phase === phase && item.text.trim() && item.owner.trim() && item.doneWhen.trim());
    if (items.length < 2) errors.push(`Add at least two checklist items for day ${phase}.`);
  }
  draft.items.forEach((item, index) => {
    if (!item.text.trim() && !item.owner.trim()) return;
    needText(item.text, 10, 300, `Checklist item ${index + 1}`, errors);
    needText(item.owner, 2, 80, `Owner for item ${index + 1}`, errors);
    needText(item.doneWhen, 8, 240, `Done-when for item ${index + 1}`, errors);
  });
  return fail(errors);
}

const VALIDATORS: Record<string, (data: unknown) => Validation> = {
  "time-leak-audit": validateWorkshop1,
  "lead-follow-up": validateWorkshop2,
  "support-triage": validateWorkshop3Shape,
  "sop-blueprint": validateWorkshop4,
  "brand-voice-studio": validateWorkshop5,
  "rollout-builder": validateWorkshop6,
};

export function validateWorkshop(slug: string, data: unknown): Validation {
  const validator = VALIDATORS[slug];
  if (!validator) return { ok: false, errors: ["Unknown workshop."] };
  return validator(data);
}

export function sampleWorkshop1(): Workshop1Data {
  return {
    businessName: "Maple Street Plumbing",
    tasks: [
      {
        name: "First reply to web leads",
        owner: "Office manager",
        minutes: 12,
        timesPerWeek: 25,
        hourlyRate: 28,
        pain: 5,
      },
      {
        name: "Rewrite estimate notes into a quote email",
        owner: "Owner",
        minutes: 20,
        timesPerWeek: 10,
        hourlyRate: 75,
        pain: 4,
      },
      {
        name: "File paid invoices into the job folder",
        owner: "Bookkeeper",
        minutes: 8,
        timesPerWeek: 15,
        hourlyRate: 32,
        pain: 2,
      },
    ],
    focusTask: 1,
    prompt: {
      role: "You are the office lead at a residential plumbing company. You turn technician notes into clear customer quote emails.",
      context:
        "Maple Street Plumbing repairs and replaces residential plumbing in the city and inner suburbs. A technician visits, then the office emails the quote the same day. We do not discount to win a bid.",
      task: "Draft a quote email from the technician's raw notes and the price a human already entered.",
      inputs: "Customer name, job address, what the tech found, recommended work, the price, and anything we will not do.",
      steps:
        "Open with the problem in plain language.\nState the recommended work in one short paragraph.\nPut the price on its own line and say what is included.\nNote exclusions only if the notes include them.\nClose with how to approve the quote.",
      outputFormat: "Subject line, greeting, short body, a price line, an approval line, and a sign-off.",
      constraints:
        "Do not invent scope or prices. Do not apologize for the price. Do not mention competitors. If a number is missing, write [MISSING] instead of guessing. Keep it under 180 words.",
    },
    sampleInput:
      "Customer: Alicia Nguyen\nAddress: 14 Maple Street\nTech notes: 12-year-old 50-gal gas water heater. Pilot will not stay lit. Heavy rust at the base. Recommend replace with 50-gal standard vent, not tankless. Flue looks okay.\nPrice: $1,840 installed, includes haul-away and permit.\nNot included: electrical work.\nCustomer works until 6pm. Decision maker: yes.",
    outputType: "email",
    testRan: true,
  };
}

export function sampleWorkshop2(): Workshop2Data {
  const data = starterWorkshop2("home");
  const stamp = flowStamp(data);
  data.scenariosTested = ["urgent", "price", "bad-fit", "strong"].map((id) => ({ id, stamp }));
  return data;
}

export function sampleWorkshop5(): Workshop5Data {
  const base: Workshop5Data = {
    businessName: "Maple Street Plumbing",
    traits: ["Plain-spoken", "Direct about price"],
    wordsUse: "before we start, the price includes, we'll tell you",
    wordsAvoid: "valued customer, synergy, cheap, ASAP",
    proof: "We give the price before we open a wall, and labor is warranted for one year.",
    ownerLine: "We'll tell you the price before we start.",
    reviews: { five: "", mixed: "", critical: "" },
    sourceStory:
      "Alicia called about a water heater that would not stay lit. The technician found rust at the base, recommended a straight replacement rather than a tankless unit, and emailed a price the same afternoon. She approved before dinner, and the old tank was hauled away the next morning.",
    calendar: emptyCalendar(),
  };
  base.reviews = draftReviews(base);
  base.calendar = draftCalendar(base);
  return base;
}

function submitted<T>(progress: ProgressData, slug: string, coerce: (data: unknown) => T): T | null {
  const record = progress.workshops[slug];
  if (!record?.submittedAt) return null;
  return coerce(record.data);
}

export function compilePlaybook(options: { ownerName: string; progress: ProgressData; preface?: string }): Playbook {
  const ownerName = options.ownerName.trim() || "The owner";
  const w1 = submitted(options.progress, "time-leak-audit", coerceWorkshop1);
  const w2 = submitted(options.progress, "lead-follow-up", coerceWorkshop2);
  const w3 = submitted(options.progress, "support-triage", coerceWorkshop3);
  const w4 = submitted(options.progress, "sop-blueprint", coerceWorkshop4);
  const w5 = submitted(options.progress, "brand-voice-studio", coerceWorkshop5);
  const w6 = submitted(options.progress, "rollout-builder", coerceWorkshop6);
  const businessName =
    w1?.businessName.trim() ||
    w2?.businessName.trim() ||
    w5?.businessName.trim() ||
    w6?.companyName.trim() ||
    "your business";
  const gaps = completionGaps(options.progress);
  const sections: PlaybookSection[] = [];
  const opening: PlaybookSection = {
    id: "opening",
    kicker: "Capstone",
    title: "How to use this playbook",
    paragraphs: [
      `This playbook belongs to ${ownerName} at ${businessName}. It was assembled from the workshops in the Harborline AI Bootcamp. Treat it as an operating document: edit a section when a workflow changes, and read it once a month.`,
      "For the next 90 days, run one new automation at a time. A person checks customer-facing output until it has earned trust. A workflow that does not save hours or reduce mistakes gets fixed or stopped.",
    ],
    bullets: [],
    blocks: [],
  };
  if (options.preface?.trim()) {
    opening.blocks.push({ label: "Owner's note", text: options.preface.trim() });
  }
  sections.push(opening);

  if (w1) {
    const focus = w1.tasks[w1.focusTask] ?? w1.tasks[0];
    const math = taskMetrics(focus);
    sections.push({
      id: "roi",
      kicker: "Workshop 1",
      title: "Where the hours and dollars are",
      paragraphs: [
        `The first workflow to build is “${focus.name}.” It takes about ${formatHours(math.hoursPerWeek)} a week, roughly ${money(math.annualCost)} a year at the rate you entered, with a pain score of ${focus.pain} out of 5.`,
        "Leave the other two tasks on the list. Do not open a second build until this one has run for two weeks with a person checking the output.",
      ],
      bullets: w1.tasks.map((task, index) => {
        const item = taskMetrics(task);
        return `${task.name} — ${formatHours(item.hoursPerWeek)} a week, ${money(item.annualCost)} a year, pain ${task.pain}/5, owned by ${task.owner}${index === w1.focusTask ? ". Start here." : "."}`;
      }),
      blocks: [{ label: "Prompt to copy", text: assemblePrompt(w1) }],
    });
  }

  if (w2) {
    sections.push({
      id: "leads",
      kicker: "Workshop 2",
      title: "Lead intake and follow-up",
      paragraphs: [
        `${w2.businessName} sells ${w2.offer} in ${w2.serviceArea}. A lead is worth a next step when the budget clears “${w2.rules.budgetMinimum}”, the timing fits “${w2.rules.timeline}”, ${w2.rules.mustBeDecisionMaker ? "and the person can approve the work" : "even if the sender is not the final signer"}.`,
        w2.rules.urgentOverride
          ? "Urgent requests skip the slow sequence and go to a person."
          : "The urgent override is off. Same-day emergencies currently travel with ordinary leads. Turn it on if that is not what you meant.",
      ],
      bullets: [`Decline when: ${w2.rules.disqualifyIf}`, `Stop rules: ${w2.stopRules}`],
      blocks: w2.touches.map((touch, index) => ({
        label: `Touch ${index + 1} · ${touch.delay} · ${touch.channel}`,
        text: `Subject: ${touch.subject}\n\n${touch.body}`,
      })),
    });
  }

  if (w3) {
    sections.push({
      id: "support",
      kicker: "Workshop 3",
      title: w3.playbookName || "Customer support playbook",
      paragraphs: [
        `Tone: ${w3.tone}`,
        `Refunds and adjustments over ${w3.refundThreshold} go to a person. The model does not get to make a customer whole by inventing a concession.`,
      ],
      bullets: w3.kb.filter((entry) => entry.question.trim()).map((entry) => `${entry.question.trim()} — ${entry.answer.trim()}`),
      blocks: [
        { label: "AI may handle", text: w3.aiHandles },
        { label: "A human handles", text: w3.humanHandles },
        { label: "Never say", text: w3.neverSay },
      ],
    });
  }

  if (w4) {
    sections.push({
      id: "operations",
      kicker: "Workshop 4",
      title: w4.processName,
      paragraphs: [w4.processGoal, `Build it in ${w4.platform === "other" ? "the tool you named" : w4.platform}. ${w4.platformNote}`],
      bullets: w4.steps.map((step, index) => {
        const label = STEP_TYPES.find((item) => item.id === step.type)?.label ?? step.type;
        return `${index + 1}. ${label}: ${step.title}. ${step.detail}${step.tool ? ` Tool: ${step.tool}.` : ""}`;
      }),
      blocks: [{ label: "Spec to hand a builder", text: workshop4Markdown(w4) }],
    });
  }

  if (w5) {
    sections.push({
      id: "marketing",
      kicker: "Workshop 5",
      title: "Voice, reviews, and the content week",
      paragraphs: [
        `${w5.businessName} sounds ${w5.traits.join(", ")}. Words we use: ${w5.wordsUse}. Words we avoid: ${w5.wordsAvoid}.`,
        `Proof we are willing to repeat: ${w5.proof}`,
      ],
      bullets: w5.calendar.map((piece) => `${piece.day} · ${piece.channel}`),
      blocks: [
        { label: "A sentence only the owner would say", text: w5.ownerLine },
        { label: "Five-star review", text: w5.reviews.five },
        { label: "Mixed review", text: w5.reviews.mixed },
        { label: "Critical review", text: w5.reviews.critical },
        { label: "Source story", text: w5.sourceStory },
        ...w5.calendar.map((piece) => ({ label: `${piece.day} · ${piece.channel}`, text: piece.piece })),
      ],
    });
  }

  if (w6) {
    sections.push({
      id: "rollout",
      kicker: "Workshop 6",
      title: "Policy and the 90-day rollout",
      paragraphs: [
        `${w6.policyOwner} owns the policy at ${w6.companyName}.`,
        w6.teamPromise,
      ],
      bullets: w6.items.map((item) => `Day ${item.phase}: ${item.text} Owner: ${item.owner}. Done when ${item.doneWhen}`),
      blocks: [
        { label: "Approved tools", text: w6.approvedTools },
        { label: "Never paste", text: w6.neverPaste },
        { label: "Human review required", text: w6.humanReview },
        { label: "When something goes wrong", text: w6.mistakePath },
      ],
    });
  }

  return {
    businessName,
    ownerName,
    sections,
    gaps,
    ready: gaps.length === 0,
  };
}

export function playbookMarkdown(playbook: Playbook): string {
  const lines = [`# ${playbook.businessName} — AI implementation playbook`, ``, `Prepared for ${playbook.ownerName}.`, ``];
  for (const section of playbook.sections) {
    lines.push(`## ${section.title}`, ``);
    for (const paragraph of section.paragraphs) lines.push(paragraph, ``);
    for (const bullet of section.bullets) lines.push(`- ${bullet}`);
    if (section.bullets.length) lines.push("");
    for (const block of section.blocks) {
      lines.push(`### ${block.label}`, ``, block.text, ``);
    }
  }
  return lines.join("\n").trim() + "\n";
}

export function sampleWorkshop3Shell(): Workshop3Data {
  return { ...emptyWorkshop3(), ...sampleKnowledge(), routes: {} };
}
