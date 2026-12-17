export const SUPPORT_CATEGORIES = [
  { id: "faq", label: "Hours, location, and basic questions" },
  { id: "billing", label: "Routine billing" },
  { id: "services", label: "A published service fact" },
  { id: "complaint", label: "Complaint or refund demand" },
  { id: "safety", label: "Safety, or someone stuck right now" },
  { id: "repeat", label: "Repeat failure" },
] as const;

export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number]["id"];

export interface SupportCase {
  id: string;
  from: string;
  subject: string;
  channel: string;
  body: string;
}

export const SUPPORT_CASES: SupportCase[] = [
  {
    id: "hours",
    from: "jordan.lee@email.com",
    subject: "Are you open Saturday?",
    channel: "Web form",
    body: "Hi — can someone confirm Saturday hours for the front desk? We are trying to drop off paperwork before a trip on Sunday. Thanks, Jordan.",
  },
  {
    id: "lawyer",
    from: "avery.cole@email.com",
    subject: "This is unacceptable",
    channel: "Email",
    body: "Your crew left the bathroom unusable and I want a full refund. I have photos. If I don't hear from an owner today I will call my lawyer and post this everywhere. Avery Cole.",
  },
  {
    id: "invoice",
    from: "ap@northwindstudio.com",
    subject: "Please resend invoice 1842",
    channel: "Email",
    body: "Accounts payable here. We never received invoice 1842. Please resend the same invoice to ap@northwindstudio.com. Do not change the amount. Thanks.",
  },
  {
    id: "gate",
    from: "On-site text",
    subject: "Tech is outside and the gate code failed",
    channel: "SMS",
    body: "Your technician is at the door and the gate code you sent doesn't work. We are locked out. There is a child in the car and it is hot. Please call me now.",
  },
  {
    id: "financing",
    from: "sam.okonkwo@email.com",
    subject: "Payment plans?",
    channel: "Web chat",
    body: "Your website says you offer payment plans but it doesn't explain them. What are the terms? I don't want a sales call, I just want the written policy.",
  },
  {
    id: "noshow",
    from: "priya.shah@email.com",
    subject: "Third time nobody showed",
    channel: "Email",
    body: "This is the third appointment in a month where nobody arrived and nobody called. I took time off work again today. I need a person, not another automated sorry. Priya.",
  },
];

export interface SupportRoute {
  route: "ai" | "human";
  category: SupportCategory;
}
