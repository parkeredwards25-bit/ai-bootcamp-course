import type { Block } from "../../shared/blocks.ts";
import { example, h, ol, p, table, tip, ul, watch } from "./helpers.ts";

export const m4: Record<string, Block[]> = {
  "one-page-sop": [
    p("If a process lives in the founder's head, it is not a process. It is a dependency. An SOP good enough to automate is short enough to read on a Tuesday morning. If it needs a novel, you do not understand it well enough to hand it to a tool."),
    h("One page, four lines that matter"),
    ul([
      "Trigger. What happens in the world that starts the work? A form is submitted. An invoice is seven days overdue. A kickoff meeting ends.",
      "Steps. The actual order, including the boring ones. Save the file. Send the welcome. Ask for the prior-year statements.",
      "Owner. One name. A committee is how steps get skipped.",
      "Done when. A sentence a new hire can check. The customer has the quote, or the folder has the signed engagement. Not when we feel good about it.",
    ]),
    example(
      "Northwind's kickoff lived in one person",
      "Clients received a warm welcome and then a scramble for logins, brand files, and the questionnaire. The founder remembered the list. The producer sometimes did. Writing it down took an hour and removed a category of we forgot to ask email. Only then was it worth connecting to a form.",
    ),
    h("Write it as it is, then as it should be"),
    p("Capture the current path first, including the silly steps. People hide the workaround and then automate the fantasy. After the current path is visible, cross out steps that exist because a tool was missing or because nobody trusted the last step. The remaining path is the one you map in the workshop."),
    watch(
      "Do not automate a fight",
      "If two people disagree about the right step, a workflow will not settle it. Settle it on the page. Then automate.",
    ),
    tip(
      "Test the page",
      "Hand it to someone who does not do the task. If they have to ping you twice, the page is not done. Those pings are the steps you left out.",
    ),
  ],
  "four-box-automation": [
    p("Every automation in this bootcamp uses the same four boxes. Skip one and you get either a toy that does not run or a machine that acts without judgment. The boxes are the whole design."),
    h("The four boxes"),
    ol([
      "Trigger. The event that starts it. Be specific: invoice status becomes overdue by three days, not when finance is behind.",
      "AI step. One job. Draft, extract, classify, or rewrite. Pass only the fields that job needs.",
      "Human check. A named person approves, edits, or stops. Early on, this box is not optional for anything a customer or a ledger will see.",
      "Final action. Send, file, create the task, or update the record. If the human rejects it, the action is different: send it back with a note. Write both.",
    ]),
    table(
      ["Box", "Invoice reminder", "Meeting notes"],
      [
        ["Trigger", "Invoice is 3 days past due and not disputed", "The meeting recording or notes are marked done"],
        ["AI step", "Draft a reminder that states the invoice number, amount, and link", "Turn notes into tasks with owners"],
        ["Human check", "Bookkeeper approves the first ten, then spot-checks", "The meeting owner deletes bad tasks and assigns the rest"],
        ["Final action", "Send, or hold if they already promised payment", "Create the tasks in the tool the team already uses"],
      ],
    ),
    example(
      "Skipping the human box",
      "A studio let a model email clients whenever a proposal template was filled. It sent a scope that included a service they had stopped selling. The trigger and the action were fine. The missing box was a producer with the authority to stop the send. They put the box back and kept the automation.",
    ),
    watch(
      "One AI step, not a chain of maybes",
      "Draft the email. Do not also have the model decide the discount, pick the technician, and update the forecast in the same step. Chains hide the place where a person should have looked.",
    ),
    tip(
      "You will be asked to show all four",
      "The workshop will not submit a map that is only triggers and actions. If you cannot find the human check, the process is not ready to run unattended, and the spec should say so.",
    ),
  ],
  "client-onboarding": [
    p("Onboarding feels chaotic when the client does not know what to send and the team does not know what done looks like. The relationship is not the part to automate. The scavenger hunt is."),
    h("Automate the list, not the welcome conversation"),
    ul([
      "A welcome note in your voice that says what happens this week and what you need.",
      "A checklist of assets with examples: logins you are willing to receive through a proper share, files, prior documents, stakeholders.",
      "A folder or project that is created the same way every time.",
      "A kickoff date. The conversation itself stays human.",
      "A nudge if a required item is still missing after a few days, with a stop when the list is complete.",
    ]),
    example(
      "Calder & Bright",
      "New bookkeeping clients stalled on the same three items: entity list, prior-year returns, and read-only access. The firm wrote a one-page checklist and a reminder that only mentions the missing items. They did not automate the kickoff call, because that call is where they learn whether the engagement is real. They also refuse to accept payroll passwords in email. The checklist says so.",
    ),
    h("What goes wrong"),
    ol([
      "Asking for everything you might ever want. Clients freeze. Ask for what the first two weeks require.",
      "A cheerful sequence that keeps emailing after they have already sent the files.",
      "Creating accounts and granting access with a model in the loop. Access is a human decision.",
      "Hiding the fee or the first invoice inside a welcome series. Say it plainly.",
    ]),
    tip(
      "If you pick onboarding in the workshop",
      "Your trigger is probably the signed agreement, not the first hello. Hello is too early. The signature is the moment the checklist becomes real.",
    ),
  ],
  "invoices-notes-calendar": [
    p("You do not need a custom app to get time back in the back office. Three workflows show up in almost every company in this bootcamp. Pick one. Build it with the four boxes. Leave the other two on the list."),
    h("Invoice reminders"),
    p("Trigger on a real status: overdue, not disputed, and no promise-to-pay note in the record. The draft names the invoice number, the amount, the due date, and the way to pay. It does not editorialize about how disappointed you are. A person approves until the drafts are boring. The sequence stops the day the invoice is paid. A reminder that goes out after payment is how you train customers to distrust the automation."),
    h("Meeting notes into tasks"),
    p("The model can turn a kickoff or a job walkthrough into a list: task, suggested owner, due date if one was said. It cannot know your politics. The human who ran the meeting deletes the fluff, fixes the owners, and only then creates the tasks. Do not let the workflow assign work to people who were not in the room without that check."),
    h("Scheduling"),
    p("AI is useful at proposing two or three slots that already respect the constraints you wrote down: travel zones, job length, buffer, and who does that work. It is a poor system of record. The calendar tool, or a person, confirms the slot. A model that emails six possible times and then double-books a technician is not saving the dispatcher. It is creating Saturday."),
    example(
      "Field & Parcel's monthly wholesale call",
      "The notes always produced the same kinds of tasks: update a SKU, confirm a delivery window, send the revised order sheet. They stopped rewriting the email by hand. The owner still checks the order sheet because a wrong case count ships the wrong pallet. The check takes five minutes. The rewrite used to take thirty.",
    ),
    watch(
      "None of these need your customer list pasted into a public chat",
      "Connect the business tool, or paste a single redacted record. A spreadsheet of every customer's balance is not a prompt. It is an export you should not be casual with.",
    ),
  ],
  "choosing-a-tool": [
    p("Zapier, Make, and n8n can all run the four-box spec you are about to write. The wrong choice is the one nobody on your team will open in six weeks. Pick for the maintainer, not for the demo."),
    h("A practical split"),
    table(
      ["Tool", "Choose it when", "Think twice when"],
      [
        ["Zapier", "The owner or an assistant will maintain a mostly straight path, and you want the fewest concepts", "You need heavy branching or you must keep data off a third-party cloud"],
        ["Make", "The path has real branches, and someone on the team will learn its scenarios", "Nobody wants a second visual language"],
        ["n8n", "Someone technical will own it and you want the option to self-host", "The owner is also the technician, the salesperson, and the person on call"],
        ["Something you already pay for", "Your CRM or help desk already does this one job", "You would be bending it into a general automaton and hating it"],
      ],
      "You only need one tool for the first workflow.",
    ),
    h("Do not migrate in the same month you design"),
    p("Switching platforms feels like progress and produces none. Write the spec so a competent person could build it in any of the three. Then build it in the tool the maintainer already tolerates. If you have no tool yet and no technical owner, start with Zapier or the closest equivalent you will actually open. You can revisit the choice at day 90, not on day 3."),
    example(
      "Denise already lived in Zapier",
      "Maple Street's office manager had two working zaps for review requests and missed-call texts. The quote draft became a third zap, not a new religion. The owner was tempted by a self-hosted demo. They wrote it on the not-now list. The quote emails started going out the same week.",
    ),
    ul([
      "Name the maintainer before you name the tool.",
      "One workflow. Not a platform strategy.",
      "Keep the human check in the tool, even if it is a simple email approval.",
      "Write down where the prompt lives so it is not trapped in someone's personal account.",
    ]),
    tip(
      "The workshop asks why this tool",
      "A sentence is enough: Denise will maintain it, and she already uses Zapier. That sentence will save you a month.",
    ),
  ],
};
