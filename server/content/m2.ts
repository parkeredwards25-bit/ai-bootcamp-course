import type { Block } from "../../shared/blocks.ts";
import { example, h, ol, p, table, tip, ul, watch } from "./helpers.ts";

export const m2: Record<string, Block[]> = {
  "slow-first-reply": [
    p("A new lead is a person who asked for something and is still deciding whether you are real. The expensive failure is not a slightly clumsy sentence. It is silence until the next morning, by which point they have often talked to someone who answered."),
    h("The first message has one job"),
    p("It proves a person — or a disciplined process — saw the request, and it moves the conversation one step forward. It does not close the sale. It does not attach a price list. It does not apologize for existing."),
    ul([
      "Acknowledge the actual request, in their words where you can.",
      "Ask the one or two facts you need before a human can help.",
      "Offer a concrete next step: a call window, a visit, a booking link, or a question they can answer in one line.",
      "Tell them what happens if the situation is urgent.",
    ]),
    h("What the first message must not do"),
    ul([
      "Dump every service you sell.",
      "Offer a discount because they mentioned a competitor.",
      "Pretend you already know the scope.",
      "Sound like a ticket number. Dear valued customer is how people learn to ignore you.",
    ]),
    example(
      "Overnight forms",
      "Maple Street's web form collected name, phone, and a sentence. The office answered when Denise sat down at 8:30. Leads from 6pm to 8am waited fourteen hours. The fix was not a chatbot with a personality. It was a same-hour reply that asked: are you the owner, is the property in our area, and is water moving right now?",
    ),
    table(
      ["If they said", "The first reply does", "A person takes over when"],
      [
        ["Active leak, no heat, no water", "Acknowledges and tells them a person is calling", "Immediately"],
        ["Can you send a quote", "Asks for the facts a quote requires", "The facts are in"],
        ["What's your cheapest price", "Explains what changes the price", "They are ready to scope, not before"],
        ["Lawyer, threat, injury", "Stops the template", "Immediately"],
      ],
    ),
    tip(
      "Write the urgent sentence this week",
      "One sentence, in your voice, that tells a same-day problem how to reach a person. You will use it in the workshop simulator.",
    ),
  ],
  "qualification-that-sounds-human": [
    p("Qualification is a kindness when it is honest. It saves the lead a site visit you cannot do, and it saves your team a quote for work you should decline. It turns sour when it feels like a gate designed to waste their time. Four signals are enough for most owner-led firms."),
    h("Four yes/no signals"),
    ol([
      "Fit. Is this the offer you actually sell?",
      "Place. Is it inside the area, the market, or the customer type you serve?",
      "Timing. Can you meet the window they need, and is that window real?",
      "Authority and money. Can this person say yes, and does the budget clear the minimum you are willing to take?",
    ]),
    p("Write the rules as sentences your newest employee could apply without a meeting. Our minimum is a service call or a quoted replacement is better than we prefer serious customers. Serious is not a rule. A number and a service area are rules."),
    h("The urgent override"),
    p("Some leads should never wait for touch two. An active leak, a launch that is this week, a payroll that runs Friday. If you turn the override on, touch one tells them a person is taking it, and the rest of the sequence stays off. If you leave it off, emergencies travel with ordinary leads. That is allowed only if you mean it."),
    h("Price shoppers"),
    p("Just send your cheapest price is a lead type, not an insult. The disciplined reply does not race to a discount and does not lecture them. It says what the price depends on and asks for those facts. If they only wanted a number to wave at a competitor, the sequence ends politely at touch three."),
    example(
      "Northwind Studio",
      "A lead asked for the cheapest logo by Friday. Fit failed: the studio sells launch sites, not standalone logos. The decline was two sentences and a referral to a designer they trust. No three-touch sequence. No hurt feelings dressed up as a nurture campaign.",
    ),
    watch(
      "Do not collect a fact you will not use",
      "If the answer does not change book, nurture, decline, or call-now, take the question out. Long forms are where good leads go to stall.",
    ),
  ],
  "crm-intake": [
    p("A CRM becomes a junk drawer when every vendor field is turned on. The intake you automate should match the decision you just defined. If a field does not change the next action, it is clutter, and clutter is what people stop filling in."),
    h("A short record is a usable record"),
    ul([
      "Source. Form, phone, referral, or a named partner. You need this when you decide where to spend time.",
      "Request, in their words. Not your internal code. Their sentence.",
      "The four signals. Fit, place, timing, authority and budget. Yes, no, or unknown.",
      "Owner. The human who owes the next step.",
      "Next step and date. Call Tuesday, send the order sheet, or closed.",
      "Do-not-contact, if they opted out or told you to stop.",
    ]),
    h("Before and after"),
    example(
      "Field & Parcel, before",
      "A wholesale inquiry lived in a shared inbox. Three people had read it. Nobody knew whether the shop could receive a pallet, who approved the purchase order, or whether anyone had replied. The CRM had forty fields. The useful ones were empty.",
    ),
    example(
      "Field & Parcel, after",
      "The form asks for shop name, city, what they want to stock, the week they need it, and whether the sender can approve the order. The automation files those six facts and drafts the first reply. A person owns anything marked urgent or over a case count they chose.",
    ),
    table(
      ["Field", "Why it exists", "Leave it out when"],
      [
        ["Request in their words", "The reply should echo it", "You only store your internal SKU and lose the ask"],
        ["Budget band, not a life story", "It supports the minimum rule", "You are tempted to ask for revenue on a first form"],
        ["Owner", "Someone is accountable", "The record says team"],
        ["Next step date", "The sequence knows when to stop", "The date lives in someone's head"],
      ],
    ),
    tip(
      "Map it once",
      "Open the tool you already pay for. Hide every field your follow-up does not read. You can add a field later when a real decision needs it.",
    ),
  ],
  "three-touch-follow-up": [
    p("A follow-up sequence is not a drip campaign. It is three messages with three jobs, and a rule for when you stop. Owners get into trouble by writing five variations of just checking in. Customers experience that as noise. Three is enough if each one earns its place."),
    h("Give each touch one job"),
    ol([
      "Touch 1, immediate. Acknowledge the request and ask for the missing signal. If it is urgent, this touch also tells them a person is calling.",
      "Touch 2, about two days later. Add something useful: what changes the price, what you need for a real quote, or a short explanation of how the work goes. Do not repeat touch 1 with more exclamation points.",
      "Touch 3, about five days later. Close the loop. Say you will stop writing unless they still want to continue. People trust businesses that can end a conversation.",
    ]),
    h("Stop rules"),
    ul([
      "They booked, bought, or asked for a proposal you are already writing.",
      "They said no, or they hired someone else.",
      "The thread turned hostile, legal, or unsafe.",
      "Touch 3 has been sent.",
      "They opted out. That one is not optional.",
    ]),
    example(
      "A plumbing touch 2 that is not a nudge",
      "Following up on the water heater. The price moves with access, parts, and whether we are repairing or replacing. A photo and the address are enough for us to say whether a visit is the right next step. We don't send a lowest number before we know those facts.",
    ),
    watch(
      "Timing is a window, not a blast",
      "Immediate means within the hour your business claims to be responsive, including a template after hours if you promised that. It does not mean every lead gets a text at 11:40pm from a person's mobile. Match the channel to the way they reached you.",
    ),
    tip(
      "Tokens you can reuse",
      "In the workshop, {{first_name}}, {{request}}, {{business}}, {{offer}}, and {{area}} keep the sequence specific without rewriting it for every lead.",
    ),
  ],
  "quote-prep": [
    p("A quote is a promise with a number on it. AI can assemble the promise from notes a person already wrote. It should not invent the number, the scope, or a discount. If you remember one line from this lesson, remember that the price enters the workflow from a human, or the draft says the price is missing."),
    h("What the model is for"),
    ul([
      "Turning rough notes into sentences a customer can follow.",
      "Putting inclusions and exclusions in the same place every time.",
      "Flagging a hole. If the notes do not say whether haul-away is included, the draft should ask, not guess.",
      "Keeping the tone steady when the owner is writing the twelfth quote of the day.",
    ]),
    h("What the model is not for"),
    ul([
      "Choosing the price.",
      "Deciding to match a competitor.",
      "Adding a good idea the technician did not find.",
      "Softening the number with an apology.",
    ]),
    example(
      "The missing vent",
      "A Maple Street technician recommended a water heater replacement and wrote the price. He did not mention the flue. A thin prompt produced a confident email that assumed the flue was fine. A prompt with a [MISSING] rule produced a draft that said venting: not in the notes. Denise caught it before the customer did. The second draft was the successful one.",
    ),
    table(
      ["Quote line", "Source", "If it is absent"],
      [
        ["What we found", "Technician or consultant notes", "Say what is unknown"],
        ["What we recommend", "The notes, not a brainstorm", "Do not upgrade the job"],
        ["Price", "A field a human filled", "[MISSING]"],
        ["Not included", "The notes or your standard exclusion list", "Use the standard list only if the prompt says it is approved"],
        ["How to approve", "Your real process", "Do not invent a payment link"],
      ],
    ),
    tip(
      "Same-day is a system, not a hero",
      "The owner staying up to retype notes is not a high standard. A draft waiting for a ten-minute check at 4pm is. Module 4 turns that check into an automation spec.",
    ),
  ],
};
