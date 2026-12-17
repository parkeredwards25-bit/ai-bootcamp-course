import type { Block } from "../../shared/blocks.ts";
import { example, h, ol, p, table, tip, ul, watch } from "./helpers.ts";

export const m6: Record<string, Block[]> = {
  "data-boundaries": [
    p("The fastest way to create a serious problem with AI is to paste the wrong record into a tool you do not control. Convenience is not a policy. A one-page rule, understood by the people who do the work, prevents most of the harm. This lesson is that page in plain language. Your workshop turns it into your company's words."),
    h("Do not paste these into a public or consumer AI tool"),
    ul([
      "Card numbers, bank logins, and payment credentials.",
      "Full tax returns, payroll files, and employee pay details.",
      "Customer passwords, or a spreadsheet of customer emails you would not hand to a stranger.",
      "Health information, and anything about a child.",
      "Unreleased financials, unsigned legal disputes, and government identifiers.",
      "A prompt that includes the secret itself when a redacted version would do.",
    ]),
    h("A redaction habit"),
    ol([
      "Ask whether the draft needs the name. Often it needs the situation. Replace the name with Customer A.",
      "Remove account numbers, addresses, and photos of documents before you upload a sample.",
      "Prefer a business plan whose settings say your data is not used to train their public models — and have someone actually check that setting. Do not take a salesperson's adjective as the setting.",
      "Keep the approved tools list short. Personal free accounts are a common leak because they feel unofficial and therefore harmless.",
    ]),
    example(
      "The payroll file",
      "Calder & Bright had a client send a payroll export and ask for a summary of overtime. The useful move was to refuse the paste, ask the client for a summary with names removed, or work inside the payroll system the firm already trusts. A consumer chat window was not a third option. The policy says so in one sentence so a new hire does not have to improvise.",
    ),
    watch(
      "Connecting a tool is still a decision",
      "A no-code automation that can read your CRM can export more than a person would have pasted. Give it the minimum fields. Review access when someone leaves the company. The policy owner from the workshop is the person who does that review.",
    ),
    tip(
      "Write the never-paste list in the words your team uses",
      "If they say the QuickBooks file, write the QuickBooks file. Abstract language like sensitive data gets shrugged off. Specific nouns get followed.",
    ),
  ],
  "team-buy-in": [
    p("People resist AI when it surprises them, when it makes their work look sloppy, or when they think it is a quiet plan to remove them. A launch email about transformation creates all three. A single hated chore, designed with the person who does it, creates almost none."),
    h("Start with the person, not the announcement"),
    ol([
      "Pick the chore they already complain about. Denise did not want a strategy. She wanted the leads answered without retyping them.",
      "Let them edit the prompt. Ownership of the wording is ownership of the workflow.",
      "Keep the human check visible. They can stop a bad draft. That power is what makes the tool feel safe enough to use.",
      "Share the hour that came back in a specific way. Five hours of first replies, not AI adoption is up.",
      "Say, out loud, what this 90-day window will not do. It will not quietly replace someone's job.",
    ]),
    example(
      "The announcement that backfired",
      "A firm sent a Friday note that AI would now draft client emails to save time. On Monday the staff pasted less carefully, because the goal had been framed as speed, and they worried that careful editing would look like resistance. The redo was smaller: one workflow, one owner, edits expected, and a promise that headcount was not the project.",
    ),
    h("What to do with skepticism"),
    p("Skepticism is useful. Ask the skeptic to bring the last bad output. Fix the prompt or the check in front of them. If you argue about the future of the industry, you will not get a better quote email. If they still will not use a workflow that genuinely removes a chore, that is a management conversation, and it is not solved by a better model."),
    tip(
      "The sentence worth putting in the policy",
      "AI drafts the repetitive parts. People still own price, safety, and relationships. Nobody's job is replaced by a tool in this 90-day window.",
    ),
  ],
  "measuring-roi": [
    p("If you cannot tell whether a workflow earned its place, you will keep it out of politeness or kill it out of irritation. Both are sloppy. Measure a few numbers that a customer or a payroll would recognize. Ignore the numbers that make a tool look busy."),
    h("Four numbers"),
    table(
      ["Number", "How to count it", "A reason to stop or fix"],
      [
        ["Hours given back", "Old minutes minus new minutes, times the runs", "The check takes longer than the old task"],
        ["Cycle time", "Lead to first reply, or job to quote sent", "The median did not move after two weeks"],
        ["Escapes", "Wrong prices, wrong policies, or missed invoices that reached a customer", "Any escape you cannot explain"],
        ["Adoption", "Runs actually completed by the owner of the workflow", "It only runs when you stand there"],
      ],
    ),
    h("What not to report"),
    ul([
      "Messages generated. A thousand drafts nobody sent is a cost.",
      "The name of the model. It is not an outcome.",
      "A percentage of the business that is now AI. That sentence has no denominator you can defend.",
      "Hours you plan to save next quarter. The scoreboard is about weeks you already had.",
    ]),
    example(
      "A Friday that tells the truth",
      "Maple Street's quote workflow, week two: 16 drafts, median time from notes to sent email down from a day to four hours, Denise edited 10 lightly and rewrote 2, zero wrong prices sent. That is a keep. If week four shows the time back up because people are skipping the form, that is a fix, not a mystery.",
    ),
    watch(
      "Two weeks, then a decision",
      "Keep, fix, or stop. Fix means one change, not a new platform. Stop is allowed to be the successful outcome. Write it down so the tool does not linger as a maybe.",
    ),
    tip(
      "Put the four numbers on the same Friday as the content and support review",
      "One sitting. If the scoreboard needs its own meeting culture, it will not happen.",
    ),
  ],
  "shiny-objects": [
    p("The market will offer you a new model, a new agent, and a new inbox product every month. Some of them will be good later. Almost none of them belong in the middle of a workflow you have not finished. Shiny-object syndrome is how owners stay busy and keep the same bottleneck."),
    h("Rules that keep the 90 days intact"),
    ul([
      "One new workflow at a time. The next one starts when the current one has a keep decision, not when a demo impressed you.",
      "No new tool unless the current spec cannot run on what you already have. Want is not cannot.",
      "A not-now list. Write the idea down, in one sentence, so your brain can drop it. Review the list at day 90, not on a random Thursday.",
      "Do not change models and prompts and tools in the same week. You will not know which change helped.",
    ]),
    example(
      "The chatbot before the inbox",
      "An owner wanted a website chatbot because a competitor had one. Their shared inbox still had no labels and no escalation rule. The chatbot would have become a second inbox with worse answers. They put the chatbot on the not-now list and finished the triage rules. The competitor's chatbot was not a strategy. It was a widget.",
    ),
    h("How to tell a real need from a demo"),
    ol([
      "Can you name the trigger and the final action?",
      "Did the four-box spec fail in the current tool, or did the demo just look smoother?",
      "Who maintains it next month?",
      "What will you stop doing if you start this?",
    ]),
    p("If you cannot answer the last question, you are adding work. The bootcamp is supposed to remove work."),
    tip(
      "You are allowed to be bored",
      "A stable quote draft is supposed to become boring. Boredom means the human check is light and the customers are getting the email. Do not confuse boredom with a reason to rebuild it.",
    ),
  ],
  "operating-cadence": [
    p("The bootcamp ends. The work does not. The playbook you assemble in the capstone is the operating document, not a diploma project. What happens after submission is a cadence: a person, a month, and a definition of done that does not depend on a new idea."),
    h("Once a month, thirty minutes"),
    ul([
      "Read the never-paste list and the approved tools. Did anyone acquire a new login?",
      "Look at each workflow's last month: hours, cycle time, escapes, adoption.",
      "Keep, fix, or stop. One change per workflow at most.",
      "Check the not-now list. Promote at most one item, and only if the current workflows are stable.",
      "Note who owns each workflow. If the owner left or changed roles, name a new one before you leave the meeting.",
    ]),
    h("Done at day 90"),
    ol([
      "The first workflow from your time-leak audit has a keep or a stop, based on numbers.",
      "At least one customer-facing workflow has a human check that the team actually uses.",
      "The one-page policy has been read with the people who touch customer or financial data.",
      "You can point to hours or cycle time, not to a stack of accounts.",
      "There is a written list of what you refused to automate.",
    ]),
    example(
      "A finished quarter at Maple Street",
      "Quote emails run with Denise's check. Lead replies go out the same hour, and emergencies still ring a person. The support doc has eight answers and a $200 refund line. They did not launch a chatbot. They did not change platforms. The owner has Friday afternoons back twice a month, which was the point.",
    ),
    p("When you submit the capstone, you are not claiming the business is finished. You are claiming the plan is specific enough to run, and that you will review it like any other operating habit. That is the standard this certificate stands for."),
    tip(
      "Bring the playbook to the monthly meeting",
      "If it stays in a course login and never reaches the people who do the work, it was an exercise. Print it or share the export. Then mark it up.",
    ),
  ],
};
