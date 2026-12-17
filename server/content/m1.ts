import type { Block } from "../../shared/blocks.ts";
import { example, h, ol, p, table, tip, ul, watch } from "./helpers.ts";

export const m1: Record<string, Block[]> = {
  "where-the-hours-go": [
    p("Most owners do not have an AI problem. They have three or four chores that eat the week: answering the same lead, rewriting notes into something a customer can read, chasing an invoice, and digging through an inbox for what was promised. AI is useful when one of those chores has a shape you can describe. It is a poor place to start if the task is still a mood."),
    h("Price the hour, including yours"),
    p("Staff time has a loaded rate: wage, plus taxes, plus the overhead that disappears if you pretend the rate is the number on the offer letter. Owner time is not free because you are not on payroll. If you spent that hour selling, delivering, or going home, it had a cost. Pick a rate you would pay a capable person to do the task, and use it even when you are the person."),
    table(
      ["Signal", "Worth a first automation", "Leave it for later"],
      [
        ["Shape", "Same inputs, same output, many times a week", "Every job is a custom negotiation"],
        ["Cost", "You can name hours and a rate", "You only know that it feels busy"],
        ["Risk", "A person can check the draft before a customer relies on it", "A wrong answer changes a price, a filing, or someone's safety"],
        ["Owner", "A named human still owns the outcome", "The hope is that the tool will own it"],
      ],
      "A first automation has to pass every row in the left column.",
    ),
    example(
      "Maple Street Plumbing",
      "Denise, the office manager, spent about twelve minutes on every web lead turning the form into a text. Twenty-five leads a week is five hours before anyone called the customer back. The leak was not customer service in the abstract. It was the first reply. That is a task with a name, a count, and a person.",
    ),
    h("Separate the bottleneck from the wish"),
    p("I want to use AI is not a project. A project sounds like: every weekday we rewrite technician notes into a quote email, the owner does it, it takes about twenty minutes, and the customer waits. Write the sentence before you open a tool. If you cannot finish the sentence, you are not ready to automate it, and that is useful information."),
    ul([
      "Name the task the way a new hire would recognize it.",
      "Name the person who does it today.",
      "Count minutes per occurrence and times per week. Estimates are allowed. Vibes are not.",
      "Put a rate on the hour. Use the owner's rate when the owner is the bottleneck.",
      "Note what happens if the draft is wrong. That tells you how close a human needs to stand.",
    ]),
    watch(
      "The expensive task is sometimes the quiet one",
      "A painful chore done by a $28/hour coordinator can cost less per year than a shorter chore done by the owner at $75/hour. The workshop calculator ranks both. Do not let the loudest complaint automatically win.",
    ),
    tip(
      "Do this before the next lesson",
      "Write down three tasks you touched more than once this week. Do not pick a strategy. Pick a chore. You will use them in the workshop.",
    ),
  ],
  "bottleneck-patterns": [
    p("You do not need a unique AI strategy. Small and midsize businesses leak time in the same few shapes. Once you can see the shape, you can decide whether a draft, a sort, or a reminder is the right tool. Most early wins are one of the five patterns below."),
    h("1. First response"),
    p("A request arrives by form, email, voicemail, or direct message. Someone copies it into another system and sends a first reply that asks the same two questions every time. The value is speed and consistency, not literature. The human still handles the unusual reply."),
    h("2. Notes into a customer-facing document"),
    p("A technician, consultant, or founder leaves raw notes. A second person turns those notes into a quote, a recap, or a scope email. The facts already exist. The work is structure, tone, and not dropping a number. This pattern fails the moment the model is allowed to invent the price or the scope."),
    h("3. Sort and route"),
    p("An inbox, a shared mailbox, or a pile of forms needs a label: who owns it, how urgent it is, and whether a person must see it before anything is sent. Sorting is a strong use of AI. Sending is a separate decision."),
    h("4. Remind and follow up"),
    p("The work is a sequence with a stop rule. Lead follow-up, invoice reminders, review requests, and onboarding nudges all live here. A reminder without a stop rule becomes nagging, and nagging trains customers to ignore you."),
    h("5. A conversation into a checklist"),
    p("A meeting, a site visit, or a sales call ends. Someone has to turn it into tasks, owners, and dates. AI is good at the first list. A person still assigns the work and deletes the junk."),
    example(
      "Northwind Studio",
      "The founders kept rewriting proposal notes into a client email the night before the pitch. Same headings every time: what we heard, what we will make, what we will not make, the fee, and how to say yes. That is pattern two. Their wish to also have AI invent the positioning was a different project, and a worse one.",
    ),
    table(
      ["Pattern", "Good first input", "Do not automate yet"],
      [
        ["First response", "Web form plus your two qualifying questions", "A custom negotiation with a long-time client"],
        ["Notes to document", "Technician or consultant notes plus a price a human entered", "A price the model is supposed to recommend"],
        ["Sort and route", "A shared inbox with folders you already trust", "A brand-new taxonomy nobody uses"],
        ["Remind", "A sequence you have already said out loud", "A blast to people who never asked"],
        ["Conversation to list", "A recorded kickoff or a site-visit note", "Performance feedback about a person"],
      ],
    ),
    tip(
      "Keep this",
      "Circle one pattern and ignore the other four until that workflow has run for two weeks. Shiny-object syndrome is a later module because it shows up this early.",
    ),
  ],
  "what-stays-human": [
    p("The useful question is not what can AI do. It is what are we willing to send, file, or charge if nobody checks. Early on, the answer should be almost nothing that a customer, a regulator, or your future self would have trouble undoing."),
    h("The customer-facing ladder"),
    ol([
      "Internal note. The model organizes notes for the team. No customer sees it. Start here when the cost of a mistake is confusion, not a refund.",
      "Draft the human sends. The model writes the email or the checklist. A named person edits and presses send. This is the right rung for quotes, support replies, and reviews during the first month.",
      "Send with a spot check. After a run of clean drafts — a practical bar is twenty in a row with only minor edits — you may let the routine ones send and review a sample each day.",
      "Send on its own. Reserve this for low-risk, reversible messages whose facts come from your systems, such as we received your form. Not for price, policy, or apologies.",
    ]),
    h("Decisions that stay with a person"),
    ul([
      "The price, the discount, and any exception to a written price.",
      "Refunds above a number you choose in the support module.",
      "Anything involving safety, a child, a threat, or the word lawyer.",
      "Hiring, firing, and feedback about a specific employee.",
      "Tax positions, legal conclusions, and medical claims. You are not running that practice inside a chat window.",
      "A relationship you would not delegate to a brand-new hire on their first afternoon.",
    ]),
    example(
      "Calder & Bright",
      "A client asked the bookkeeping firm whether a vehicle purchase should be expensed or capitalized. That is not a draft-the-reply task. The firm can use AI to assemble the facts the client already sent — date, amount, how the vehicle is used — into a memo for the accountant. The accountant writes the conclusion. The model does not get a vote.",
    ),
    watch(
      "Helpful is not the same as authorized",
      "Models are trained to be pleasing. A customer who asks for a break on price will often get a soothing paragraph and a concession you did not approve. Your prompt has to say no, and a person has to be the one who can say yes.",
    ),
    tip(
      "A rule you can post",
      "AI may draft. A named person approves anything a customer could misunderstand. We do not automate exceptions.",
    ),
  ],
  "structured-prompts": [
    p("A prompt is an operating instruction, not a wish. The owners who get repeatable drafts are not more poetic. They hand the model a job description, the facts, the steps, the format, and the fences. One task per prompt. If you need a quote email and a review response, those are two prompts."),
    h("The seven parts"),
    ol([
      "Role. Who is writing, in this business, not a generic assistant. Office lead at a plumbing company is better than expert copywriter.",
      "Context. What the business does, who it serves, and the rule that matters. We do not discount to win a bid. The model cannot guess that.",
      "Task. One sentence with one output.",
      "Inputs. The exact fields a person will paste. If a field is missing, the model should say so.",
      "Steps. The order of operations, written as a list a new hire could follow.",
      "Output format. Subject line, bullets, a table, a 120-word cap. Pick one.",
      "Constraints. What not to invent, who not to mention, and the words you will not use.",
    ]),
    h("Bad prompt, then a usable one"),
    example(
      "Too thin",
      "Write a nice quote email for a water heater. Make it friendly and professional and not too long.",
    ),
    example(
      "Usable",
      "Role: office lead at a residential plumbing company. Context: we replace residential water heaters and we never invent a price. Task: draft the quote email from the notes. Inputs: customer name, address, findings, recommended work, price, exclusions. Steps: state the problem, state the work, put the price on its own line, list exclusions only if they are in the notes, tell them how to approve. Format: subject, greeting, body, price line, approval line, sign-off. Constraints: if the price is missing, write [MISSING]. Do not apologize for the price. Do not mention competitors. Under 180 words.",
    ),
    p("The bracketed word [MISSING] is the most useful constraint in this bootcamp. It stops the model from smoothing over a hole in the notes. A quote that says [MISSING] is a successful draft. It sent the human back to the technician instead of sending a fiction to the customer."),
    watch(
      "One task",
      "Also write a social post and translate it into Spanish is how a decent prompt becomes a slot machine. Finish one output, then run a second prompt if you need a second output.",
    ),
    tip(
      "You will build one of these next",
      "The workshop asks for all seven parts, then runs them against notes you paste in. A passing prompt is specific enough that a coworker could reuse it on Monday without you in the room.",
    ),
  ],
  "weekly-rhythm": [
    p("The first afternoon with a new workflow feels like progress. The third Tuesday tells you whether it is real. Owners abandon AI work because nobody owns the review, not because the model was unimpressive once. Put the workflow on the calendar before you add another tool."),
    h("Forty-five minutes, same weekday"),
    ul([
      "Ten minutes: look at the runs since last week. How many, who edited them, and whether a customer saw a mistake.",
      "Fifteen minutes: read five outputs. Not the best five. The last five, or a random five.",
      "Ten minutes: change one line of the prompt or the checklist. One line. Write down what you changed.",
      "Ten minutes: decide keep, fix, or stop. If you cannot name the hour it gave back or the mistake it prevented, it is not earning its place.",
    ]),
    h("A scoreboard with four numbers"),
    table(
      ["Number", "Example", "Ignore"],
      [
        ["Runs", "18 quote drafts this week", "Messages generated, as a boast"],
        ["Edits", "11 sent with light edits, 7 rewritten", "A vibe that it seems better"],
        ["Time", "Quote emails went from 20 minutes to 8", "Hours you hope to save next quarter"],
        ["Escapes", "0 wrong prices reached a customer", "Likes, impressions, and model names"],
      ],
    ),
    example(
      "What stopping looks like",
      "Field & Parcel tried to have a model write the entire weekly wholesale newsletter from scratch. The owner spent longer fact-checking it than writing it. They stopped that workflow and kept a smaller one: turn one real shipment story into a first draft the owner edits in fifteen minutes. Stopping was the win.",
    ),
    h("Do not add a tool during the trial"),
    p("Two weeks, one workflow, one place the prompt lives, one person who can change it. If someone on the team finds a new product mid-trial, it goes on a not-now list. You will formalize that list in Module 6. You can practice it now."),
    tip(
      "Keep this",
      "A workflow without a weekday and an owner is a demo. Put the review on the calendar before you submit the workshop.",
    ),
  ],
};
