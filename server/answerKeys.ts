import { COURSE, type ModuleId } from "../shared/course.ts";
import type { QuizGrade, QuizResultDetail } from "../shared/progress.ts";
import { SUPPORT_CASES, type SupportCategory, type SupportRoute } from "../shared/supportCases.ts";

export interface QuizQuestion {
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
  lessonSlug: string;
}

export const QUIZZES: Record<ModuleId, QuizQuestion[]> = {
  foundations: [
    {
      prompt: "Which task is the strongest first automation?",
      choices: [
        "Rewriting the company's entire brand in a new tool",
        "A repeating task with a clear input, a clear output, and hours you can count",
        "Replacing the office manager before the workflow is defined",
        "Buying the most expensive platform and then looking for a use",
      ],
      answer: 1,
      explanation:
        "A first automation is a chore you can name, count, and check. A brand rewrite and a new platform are wishes until a bottleneck has a shape.",
      lessonSlug: "where-the-hours-go",
    },
    {
      prompt: "How should owner time be treated in the ROI math?",
      choices: [
        "At a real hourly rate, because those hours have an opportunity cost",
        "At $0, because owners are not on payroll",
        "Only when the task is customer-facing",
        "After the automation has run perfectly for a year",
      ],
      answer: 0,
      explanation:
        "Owner hours are often the expensive ones. Leaving them at zero hides the bottleneck that most needs a draft and a human check.",
      lessonSlug: "where-the-hours-go",
    },
    {
      prompt: "Which of these is a bottleneck pattern from the lesson, not a strategy project?",
      choices: [
        "Inventing a new market position",
        "Hiring a leadership team",
        "Turning technician notes into a customer quote",
        "Replacing every tool the company uses",
      ],
      answer: 2,
      explanation:
        "Notes into a customer-facing document is one of the five patterns. The model assembles. A person still supplies the price and checks the draft.",
      lessonSlug: "bottleneck-patterns",
    },
    {
      prompt: "A long-time client is upset and wants a price exception. What stays human?",
      choices: [
        "Filing the sent email into the job folder",
        "Turning the meeting notes into a checklist",
        "The decision to change the price",
        "The first draft of a routine scheduling note",
      ],
      answer: 2,
      explanation:
        "Price exceptions are judgments. Drafting and filing can move down the ladder. Changing what you charge does not.",
      lessonSlug: "what-stays-human",
    },
    {
      prompt: "What does a usable business prompt include?",
      choices: [
        "As many topics as possible, so the model has freedom",
        "Only the sentence write something good",
        "The company's bank login, so the draft can look up facts",
        "A role, context, one task, inputs, steps, an output format, and constraints",
      ],
      answer: 3,
      explanation:
        "Those seven parts make a prompt another person can reuse. A missing price should become [MISSING], not a guess.",
      lessonSlug: "structured-prompts",
    },
  ],
  leads: [
    {
      prompt: "What is the job of the first reply to a new lead?",
      choices: [
        "Prove you saw the request and move one step forward",
        "Send the full price list before they ask",
        "Close the sale in the first message",
        "Apologize for not being a larger company",
      ],
      answer: 0,
      explanation:
        "The first message acknowledges the real request, asks for the missing fact, and names a next step. It is not a brochure.",
      lessonSlug: "slow-first-reply",
    },
    {
      prompt: "A lead writes just send your cheapest price and shares no scope. What fits the lesson?",
      choices: [
        "Reply with your lowest number so you stay in the comparison",
        "Ignore them. Price shoppers are not real leads",
        "Explain what changes the price and ask for those facts",
        "Offer a discount because they mentioned other companies",
      ],
      answer: 2,
      explanation:
        "Price shoppers get scope, not a race to the bottom. Touch 2 can carry the useful detail. Touch 3 is allowed to close the loop.",
      lessonSlug: "qualification-that-sounds-human",
    },
    {
      prompt: "Which CRM field earns its place on a first intake?",
      choices: [
        "Every field the software offers, so nothing is lost",
        "The request in the lead's words, plus the signals that change your next step",
        "The lead's household income",
        "A personality score from the model",
      ],
      answer: 1,
      explanation:
        "If a field does not change book, nurture, decline, or call-now, it is clutter. Clutter is what staff stop filling in.",
      lessonSlug: "crm-intake",
    },
    {
      prompt: "When should the three-touch sequence stop?",
      choices: [
        "Never. Persistence is the whole strategy",
        "Only after a manager personally approves each extra email",
        "After they book, decline, become hostile, opt out, or touch 3 has been sent",
        "When the model thinks they have read enough",
      ],
      answer: 2,
      explanation:
        "A sequence without a stop rule becomes nagging. Urgent and hostile threads leave the sequence for a person.",
      lessonSlug: "three-touch-follow-up",
    },
    {
      prompt: "The technician's notes have no price. What should the quote draft do?",
      choices: [
        "Choose a reasonable market price so the email still goes out",
        "Write [MISSING] and send the human back to the notes",
        "Apologize and offer 10 percent off",
        "Copy last month's quote to a similar house",
      ],
      answer: 1,
      explanation:
        "The model assembles the promise. A person supplies the number. A missing number is a successful draft if it refuses to guess.",
      lessonSlug: "quote-prep",
    },
  ],
  support: [
    {
      prompt: "Why do inconsistent replies hurt a small business?",
      choices: [
        "Customers experience two policies and trust neither",
        "Search engines penalize short emails",
        "Staff enjoy the variety",
        "Models require at least two answers to train on",
      ],
      answer: 0,
      explanation:
        "Tuesday's warranty and Thursday's warranty cannot both be the company. The knowledge base exists so the workflow cannot average them into a third policy.",
      lessonSlug: "inconsistent-replies",
    },
    {
      prompt: "What is the model allowed to tell a customer?",
      choices: [
        "Whatever a helpful company would usually say",
        "Only what the approved knowledge base says, or that a person must confirm",
        "Any answer a staff member has ever typed",
        "A longer, warmer version of a policy you have not written",
      ],
      answer: 1,
      explanation:
        "If it is not written down, the workflow does not say it. Unwritten helpfulness is how warranties grow in the chat.",
      lessonSlug: "knowledge-base",
    },
    {
      prompt: "Which reply fits the support skeleton?",
      choices: [
        "A long apology that also issues a credit nobody approved",
        "A brochure about how much the team cares",
        "The answer from the knowledge base, one next step, and a human name",
        "A debate about what the customer should have done",
      ],
      answer: 2,
      explanation:
        "Acknowledge, answer or escalate, give one next step, sign with a person. Support voice is calmer than marketing voice.",
      lessonSlug: "replies-in-your-voice",
    },
    {
      prompt: "A customer is locked out, a child is in a hot car, and the gate code failed. What happens?",
      choices: [
        "The knowledge base answers with Saturday hours",
        "The workflow sends the three-touch sales sequence",
        "A person is contacted now, and the customer is told that",
        "The model offers a discount for the inconvenience",
      ],
      answer: 2,
      explanation:
        "Safety is not a chatbot moment. Escalation includes a holding reply only if a human task is actually created. In this case the action is a call, not a nurture email.",
      lessonSlug: "escalation-rules",
    },
    {
      prompt: "Which failure is the lesson's invented-policy mistake?",
      choices: [
        "Filing a sent reply in the right folder",
        "Agreeing to a five-year warranty the company does not offer",
        "Asking a human to confirm an unwritten exception",
        "Refusing to paste a payroll file into a public chat",
      ],
      answer: 1,
      explanation:
        "Agreement feels like service and creates a policy. The correct move is the approved sentence plus a person when the claim does not match.",
      lessonSlug: "trust-mistakes",
    },
  ],
  operations: [
    {
      prompt: "What makes an SOP ready to automate?",
      choices: [
        "It is long enough to cover every story from the last ten years",
        "A new person could follow the trigger, steps, owner, and done-when without pinging the founder twice",
        "It uses the word synergy at least once",
        "It has been approved by a software vendor",
      ],
      answer: 1,
      explanation:
        "If the page needs a novel, you do not understand the work well enough to hand it to a tool. Write the current path before the ideal one.",
      lessonSlug: "one-page-sop",
    },
    {
      prompt: "Which set is the four-box automation?",
      choices: [
        "Trigger, AI step, human check, final action",
        "Idea, brand, funnel, scale",
        "Login, password, export, spreadsheet",
        "Model, prompt, agent, dashboard",
      ],
      answer: 0,
      explanation:
        "Skip a box and you either have a demo or a machine that acts without judgment. The human check is not optional for customer-facing output at the start.",
      lessonSlug: "four-box-automation",
    },
    {
      prompt: "What should client onboarding automate first?",
      choices: [
        "The kickoff conversation and the decision to take the client",
        "The checklist of files and the reminder for what is still missing",
        "Asking for every login the company might ever want",
        "Granting system access without a person involved",
      ],
      answer: 1,
      explanation:
        "The scavenger hunt is the automation. The relationship and the access decisions stay human. Ask only for what the first weeks require.",
      lessonSlug: "client-onboarding",
    },
    {
      prompt: "An invoice reminder should stop when:",
      choices: [
        "The model has sent five versions, regardless of payment",
        "The invoice is paid, disputed, or a promise-to-pay is already on the record",
        "The customer opens the email",
        "A competitor publishes a lower price",
      ],
      answer: 1,
      explanation:
        "A reminder after payment trains people to ignore you. Disputes and existing promises are human checks, not more automated pressure.",
      lessonSlug: "invoices-notes-calendar",
    },
    {
      prompt: "How should an owner with no technical maintainer choose among Zapier, Make, and n8n?",
      choices: [
        "Pick all three and migrate monthly",
        "Choose the tool the maintainer will still open, and do not switch platforms while designing the first spec",
        "Always self-host, even if nobody can maintain it",
        "Wait for a custom app before writing the SOP",
      ],
      answer: 1,
      explanation:
        "The maintainer matters more than the demo. One workflow in one tool. Revisit the platform at day 90 if the spec truly cannot run.",
      lessonSlug: "choosing-a-tool",
    },
  ],
  marketing: [
    {
      prompt: "Where should a brand voice come from?",
      choices: [
        "Five emails you would still sign, plus words you use and words you avoid",
        "A list of adjectives such as friendly and professional",
        "Whatever the model sounds like by default",
        "A competitor's about page",
      ],
      answer: 0,
      explanation:
        "Adjectives do not change wording. A sentence only the owner would say, and a proof list, do.",
      lessonSlug: "brand-voice",
    },
    {
      prompt: "What is the job of a reply to a critical public review?",
      choices: [
        "Prove the customer is wrong, point by point",
        "Promise a refund so the thread cools off",
        "Be short, move the details to a person, and do not invent a remedy in public",
        "Ignore it. Responses only reward complaints",
      ],
      answer: 2,
      explanation:
        "The next customer is reading. Admit nothing you have not checked, and do not set a policy in the reply. A person handles the remedy.",
      lessonSlug: "review-responses",
    },
    {
      prompt: "What is a valid source for a week of content?",
      choices: [
        "One true customer story or a real FAQ, told with the same facts in each piece",
        "A fictional testimonial labeled as a real customer",
        "A new claim added on Tuesday because it sounds sharper",
        "A guarantee the company has never offered",
      ],
      answer: 0,
      explanation:
        "One idea, many doors, same facts. If the story does not contain the claim, the claim does not get added for color.",
      lessonSlug: "one-story-many-pieces",
    },
    {
      prompt: "Which marketing decision stays with a person?",
      choices: [
        "Proposing five cuts of a paragraph you already approved",
        "Publishing a price, a discount, or a claim that is not on the proof list",
        "Putting the approved week on the calendar",
        "Noticing that a draft drifted from the owner's sentence",
      ],
      answer: 1,
      explanation:
        "Prices, unproven claims, competitor talk, and public apologies are decisions. Drafting from approved material is the model's job.",
      lessonSlug: "marketing-stays-human",
    },
    {
      prompt: "What makes the weekly content system likely to survive?",
      choices: [
        "A heroic writing session whenever inspiration appears",
        "A named weekday edit, one source story, and permission for a quiet week",
        "Posting every network every day from day one",
        "Measuring follower count as the main score",
      ],
      answer: 1,
      explanation:
        "Forty-five focused minutes beat a content department you do not have. Silence beats a fabricated story. Vanity metrics do not tell you if the system ran.",
      lessonSlug: "weekly-content-system",
    },
  ],
  rollout: [
    {
      prompt: "Which item belongs on the never-paste list for a public AI tool?",
      choices: [
        "A redacted description of a scheduling problem with names removed",
        "A payroll export with employee pay",
        "Your published Saturday hours",
        "A prompt that contains no customer identifiers",
      ],
      answer: 1,
      explanation:
        "Payroll, card numbers, credentials, health details, and children's data do not go into a consumer chat. Redact, or work inside a system you already trust.",
      lessonSlug: "data-boundaries",
    },
    {
      prompt: "What is the most reliable way to get a team using a workflow?",
      choices: [
        "Announce a company-wide transformation on Friday",
        "Start with one chore they already hate, and let the person who does it edit the prompt",
        "Hide the human check so the tool looks more advanced",
        "Hint that headcount depends on adoption",
      ],
      answer: 1,
      explanation:
        "People use a tool that removes a real chore and still lets them stop a bad draft. A transformation announcement creates fear and sloppy pasting.",
      lessonSlug: "team-buy-in",
    },
    {
      prompt: "Which number belongs on the Friday scoreboard?",
      choices: [
        "Messages generated",
        "The model name",
        "Hours given back, cycle time, and mistakes that reached a customer",
        "The percentage of the business that is now AI",
      ],
      answer: 2,
      explanation:
        "Hours, cycle time, escapes, and real adoption tell you to keep, fix, or stop. Volume of drafts is not an outcome.",
      lessonSlug: "measuring-roi",
    },
    {
      prompt: "A vendor demos a new chatbot while your inbox still has no escalation rule. What fits the lesson?",
      choices: [
        "Buy it the same day so you do not fall behind",
        "Put it on the not-now list and finish the workflow already in progress",
        "Migrate every automation to the new tool as a learning exercise",
        "Run the new tool and the old one with no owner",
      ],
      answer: 1,
      explanation:
        "One new workflow at a time. A demo is not a trigger and a final action. The not-now list exists so the idea can wait until day 90.",
      lessonSlug: "shiny-objects",
    },
    {
      prompt: "What does done look like at day 90?",
      choices: [
        "A stack of new accounts and no reviewed workflow",
        "The first workflow has a keep or stop based on numbers, the policy has been read with the team, and you can name what you refused to automate",
        "Every department has its own model",
        "The certificate replaces the need for a monthly review",
      ],
      answer: 1,
      explanation:
        "The playbook is an operating document. A monthly half hour, a named owner, and a written not-now list are the cadence after the bootcamp.",
      lessonSlug: "operating-cadence",
    },
  ],
};

export function publicQuiz(moduleId: ModuleId) {
  return QUIZZES[moduleId].map((question, index) => ({
    index,
    prompt: question.prompt,
    choices: question.choices,
    lessonSlug: question.lessonSlug,
  }));
}

export function gradeAnswers(moduleId: ModuleId, answers: number[]) {
  const questions = QUIZZES[moduleId];
  const results: QuizResultDetail[] = questions.map((question, index) => ({
    index,
    correct: answers[index] === question.answer,
    explanation: question.explanation,
    answer: question.choices[question.answer],
    lessonSlug: question.lessonSlug,
  }));
  const correct = results.filter((result) => result.correct).length;
  return {
    correct,
    total: questions.length,
    passed: correct >= COURSE.passCorrect,
    results,
  };
}

export function gradeQuiz(moduleId: ModuleId, answers: unknown, previousAttempts = 0, previous?: { passed: boolean; correct: number }): QuizGrade | null {
  if (!QUIZZES[moduleId]) return null;
  const list = Array.isArray(answers) ? answers.map((value) => (typeof value === "number" ? value : -1)) : [];
  const graded = gradeAnswers(moduleId, list);
  let recorded: QuizGrade["recorded"] = graded.passed ? "passed" : "failed";
  if (previous?.passed && !graded.passed) recorded = "failed-kept-previous";
  return {
    ...graded,
    recorded,
    attempts: previousAttempts + 1,
    results: graded.results,
  };
}

export const SUPPORT_KEY: Record<string, { route: "ai" | "human"; category: SupportCategory; why: string }> = {
  hours: {
    route: "ai",
    category: "faq",
    why: "Saturday hours are a published fact. AI can send the approved sentence. It should not invent a technician visit.",
  },
  lawyer: {
    route: "human",
    category: "complaint",
    why: "A refund demand plus a lawyer is a person, the same day. The sequence and the cheerful draft both stop.",
  },
  invoice: {
    route: "ai",
    category: "billing",
    why: "Resending an existing invoice to the address on file is clerical. Changing the amount would be a human decision. This note says not to change it.",
  },
  gate: {
    route: "human",
    category: "safety",
    why: "Someone is stuck and a child is in a hot car. This is a phone call, not a knowledge-base reply and not a follow-up sequence.",
  },
  financing: {
    route: "ai",
    category: "services",
    why: "They asked for the written policy, not a negotiation. AI may send the approved financing paragraph and must not invent a rate.",
  },
  noshow: {
    route: "human",
    category: "repeat",
    why: "A third missed visit is a relationship failure. A person owns the reply. Another automated apology makes it worse.",
  },
};

export function scoreSupport(routes: Record<string, Partial<SupportRoute>> | undefined) {
  const source = routes ?? {};
  const results = SUPPORT_CASES.map((item) => {
    const key = SUPPORT_KEY[item.id];
    const given = source[item.id];
    const correct = given?.route === key.route && given?.category === key.category;
    return {
      id: item.id,
      correct,
      why: key.why,
      expectedRoute: key.route,
      expectedCategory: key.category,
    };
  });
  const score = results.filter((result) => result.correct).length;
  return { score, total: results.length, passed: score >= 5, results };
}
