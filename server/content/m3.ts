import type { Block } from "../../shared/blocks.ts";
import { example, h, ol, p, table, tip, ul, watch } from "./helpers.ts";

export const m3: Record<string, Block[]> = {
  "inconsistent-replies": [
    p("Customers rarely complain that your writing lacked flair. They complain that Tuesday's answer and Thursday's answer described two different companies. One person said the warranty was two years. Another said ninety days. The model did not create that problem. It will happily spread it if you ask it to sound helpful without an approved answer."),
    h("Collect the questions you already answer"),
    p("For one week, write down every question that shows up more than once. Most owner-led businesses land around ten to twenty, not two hundred. Hours, service area, parking, payment methods, warranty, how to reschedule, how a refund actually works, what you do not do. That list is the seed of the knowledge base."),
    example(
      "Two warranties",
      "At Maple Street, the senior tech told a customer labor was covered for a year. A newer coordinator, trying to be reassuring in a chat, said two years. Both thought they were repeating company policy. Neither was looking at a sentence the owner had approved. The fix was one sentence in a shared document, and a rule that chat may not beat it.",
    ),
    h("Consistency is a management task"),
    ul([
      "One owner for the answer. Not the whole company.",
      "A last-reviewed date. Answers rot.",
      "A place staff can find it in under a minute. If it lives in a chat thread, it does not exist.",
      "Permission to say we need to confirm that when the document is silent.",
    ]),
    watch(
      "Do not paste the inbox into a model and ask it what your policy is",
      "It will average your past inconsistencies into a new policy you never chose. The source of truth is the document you are about to write, not the model's memory of how businesses usually work.",
    ),
    tip(
      "Start with five",
      "Five approved answers beat a fifty-page handbook nobody opens. You will write three in the workshop and you can add the rest the same way.",
    ),
  ],
  "knowledge-base": [
    p("A knowledge base for AI is not a wiki for its own sake. It is the only set of facts the workflow is allowed to state. If a claim is not in it, the draft either asks a human or says it does not know. That rule feels strict for a week and then prevents the arguments that cost you reviews."),
    h("Four fields per answer"),
    ol([
      "The question, written the way customers ask it. Not the internal name.",
      "The approved answer. Short enough to send. Specific enough that two employees would not drift.",
      "The owner. A person who can change it.",
      "What the answer must not add. Rates you will not quote, promises you will not make, exceptions you will not invent.",
    ]),
    example(
      "Financing, written so a model cannot freelance",
      "Replacements over $1,200 can be split into three monthly payments through the published financing partner. We do not offer in-house credit. The partner sets approval. Staff may not quote an interest rate. That paragraph is long enough. A model asked to be more helpful will otherwise invent 4.9 percent.",
    ),
    table(
      ["Include", "Leave out"],
      [
        ["Hours, service area, how to book", "A novel about the founding year, unless a customer asked"],
        ["The warranty you actually give", "The warranty you wish the manufacturer gave"],
        ["How to resend an invoice", "A staff member's personal cell"],
        ["What you do not service", "Competitor gossip"],
      ],
    ),
    h("Review it on a calendar"),
    p("Once a month, the owner of the document reads every answer that was used. If the business changed — new Saturday hours, a retired service, a new payment partner — the document changes the same week. The model does not get a side channel."),
    watch(
      "Public tools and private facts",
      "A knowledge base of hours and published policies can live in a carefully chosen business tool. A knowledge base of a specific customer's balance, medical detail, or a child's information should not be pasted into a consumer chat window. Module 6 draws that line in full. Do not cross it early because a draft would be easier.",
    ),
    tip(
      "The sentence to add at the top of the doc",
      "If it is not written here, we do not say it. We ask.",
    ),
  ],
  "replies-in-your-voice": [
    p("Support voice is not your marketing voice turned up. It is calmer. It answers the question first. It does not sell, and it does not grovel. A reply that sounds like a brochure makes an annoyed customer more annoyed."),
    h("A skeleton that fits most replies"),
    ol([
      "Acknowledge the actual issue in a few words. Thank you for flagging the Saturday pickup is enough. Thank you for your patience as we strive to deliver excellence is not.",
      "Answer from the knowledge base, or say a person needs to confirm.",
      "Give one next step. A time, a link, a name, or what you need from them.",
      "Sign with a human name, even if a workflow drafted the words. Anonymous brands feel like nobody is responsible.",
    ]),
    example(
      "A reply that invents comfort",
      "Bad: I'm so sorry you've had to wait, that definitely shouldn't happen, I've gone ahead and extended your warranty and issued a credit. Nobody approved the credit or the warranty. The model was being pleasant.",
    ),
    example(
      "A reply a person can send",
      "Thanks for the note, Jordan. The office is open Saturday 8 to noon for pickups. If you need a technician on Saturday, those visits are scheduled only — reply with the job address and we will say whether there is a window. — Denise, Maple Street",
    ),
    h("Voice rules that survive a busy day"),
    ul([
      "Short sentences. One idea each.",
      "No pet names for customers.",
      "No fake urgency and no fake warmth.",
      "Do not mirror insults. Calm is not the same as cold.",
      "If you would be embarrassed to read the reply aloud at the front desk, do not send it.",
    ]),
    tip(
      "Borrow from real sent mail",
      "Pull three replies a customer thanked you for. Highlight the sentences that sound like you. Those phrases belong in the tone box of the workshop, not a list of adjectives like friendly and professional.",
    ),
  ],
  "escalation-rules": [
    p("Escalation is the product. The drafts are the convenience. A support workflow that cannot hand a message to a person, with the customer told what happens next, is not ready to face customers. Silence while you figure it out is how small problems become public ones."),
    h("A split you can post above the desk"),
    table(
      ["AI may handle", "A human handles"],
      [
        ["Hours, location, how to book", "Safety, lockouts, anyone stranded"],
        ["Resending an invoice that already exists", "Disputes, credits, and refunds over your threshold"],
        ["A published policy, copied, not improved", "Price exceptions and make it right offers"],
        ["Routing a message to the right owner", "Repeat failures and anyone who asks for a person"],
        ["A holding reply that names the human", "Legal threats and accusations"],
      ],
    ),
    h("The holding reply"),
    p("When a human has to take it, the customer should not sit in a void. The workflow can send one sentence you wrote in advance: I'm looping in Denise, who handles this. You will hear from her today. Then it has to create the task for Denise. A promise with no task is a new failure."),
    example(
      "The gate code",
      "A text arrives: your technician is outside, the code failed, a child is in the car, and it is hot. That is not a knowledge-base moment and it is not a classification exercise you finish after lunch. The rule is call now. The workshop includes a message like this so the rule is felt, not just listed.",
    ),
    watch(
      "When in doubt, during the first 30 days",
      "A person sees the draft before it sends. You can loosen that after the scoreboard shows clean weeks. You cannot start loose and hope. Module 6 puts the same idea on the 30-day checklist.",
    ),
    tip(
      "Name the threshold in money",
      "Refunds and credits over a number you choose — many shops start somewhere like $200 — are human decisions. Under that, you may still want a human at the beginning. The number's job is to remove debate in the moment.",
    ),
  ],
  "trust-mistakes": [
    p("The failures that hurt are boring and repeatable. They are not a science-fiction model going rogue. They are a fluent paragraph that invented a policy, argued with a customer, or tried to buy forgiveness with your money."),
    h("Five mistakes to design against"),
    ol([
      "Invented policy. The answer was not in the knowledge base, so the model wrote a reasonable one. Reasonable is not approved.",
      "Arguing in public or in a thread. Correcting a customer point by point escalates faster than a short handoff to a person.",
      "The apology that admits fault you have not checked. I'm sorry we were negligent is a sentence for a human, a lawyer, and a very bad day — not for a template.",
      "Pasting private data into a public tool to summarize the thread. Account numbers, health details, a child's information, and full customer lists do not belong there.",
      "A discount offered to make the customer happy. Pleasing is not authorization. Concessions have an owner and a ceiling.",
    ]),
    example(
      "The warranty that grew in the chat",
      "A customer claimed a part was covered for five years. It was not. The draft agreed, because agreement felt like service. The knowledge base said one year on labor and the manufacturer's term on parts. The right reply was the approved sentence plus an offer to have the owner look at the specific job. Agreement would have created a policy.",
    ),
    h("A small red-team habit"),
    p("Once a week, have someone try to trick the workflow. Ask for a refund you do not owe. Ask it to badmouth a competitor. Paste a message with the word lawyer. Ask it to ignore the knowledge base. Write down what it did. If it broke a rule, fix the prompt or the escalation the same day. This takes twenty minutes and it is cheaper than the alternative."),
    watch(
      "Do not test with live customer secrets",
      "Use old threads with names and numbers removed, or write a fake message. The test should not create a new privacy problem.",
    ),
    tip(
      "The standard to write on the playbook",
      "We would rather be slow and accurate than fast and generous with promises we did not make.",
    ),
  ],
};
