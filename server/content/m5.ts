import type { Block } from "../../shared/blocks.ts";
import { example, h, ol, p, table, tip, ul, watch } from "./helpers.ts";

export const m5: Record<string, Block[]> = {
  "brand-voice": [
    p("Brand voice is a set of decisions you can hand to another person. It is not a mood board and it is not five flattering adjectives. Friendly, professional, and high-quality describe every business that has ever opened a laptop. They will not stop a model from sounding like a brochure."),
    h("Mine mail you were proud of"),
    ol([
      "Pull five emails or texts you would still sign. Not the ones a template wrote. The ones that sounded like the company on a good day.",
      "Highlight sentences you would say out loud at the counter or on a sales call.",
      "Write down words that show up. Write down words you would wince at. Valued customer, synergy, just circling back, and cheap are common wince words. Yours may differ.",
      "Write one sentence only the owner would say. Maple Street's is we'll tell you the price before we start. That sentence does more work than a paragraph of tone guidance.",
    ]),
    example(
      "Adjectives versus a rule",
      "Warm and expert produced emails that apologized for the price. Direct about price, with the owner's sentence attached, produced emails that stated the number and what it included. The second one is a voice. The first one is a wish.",
    ),
    h("Proof you are allowed to repeat"),
    p("Models love to invent credentials. Give them the proof you are actually willing to repeat: the warranty you give, the years on the truck, the fact that a person visits before quoting a replacement. If a claim is not on that list, it does not go in a draft. This is the marketing version of the knowledge-base rule."),
    watch(
      "Do not upload a customer's private story to find your voice",
      "Use your own sent mail, with names removed if the story is sensitive. A review response workshop comes next, and it has the same boundary: redact anything you would not read aloud in the office.",
    ),
    tip(
      "Two traits are enough",
      "Plain-spoken and direct about price will beat a list of eight. You can add a third if it changes wording. Neighborly changes wording. World-class does not.",
    ),
  ],
  "review-responses": [
    p("A review response is a public letter to the next customer, not only to the person who wrote it. The writer is angry, grateful, or mixed. Your job changes with each. One template stretched across all three sounds evasive on the bad days and giddy on the good ones."),
    h("Three jobs"),
    table(
      ["Review", "The job", "Do not"],
      [
        ["Five stars", "Thank the specific detail they mentioned. Invite them back without begging.", "Offer a coupon for praise, or reply with a slogan"],
        ["Mixed", "Own the concrete miss if you know it. Move the disputed facts offline.", "Argue a timeline in public before you have checked the job"],
        ["Critical", "Be short, human, and specific about how to reach a person. Take the details off the public thread.", "Admit legal fault, promise a refund, or blame the customer"],
      ],
    ),
    example(
      "A critical reply that does not set a policy",
      "We're sorry this was your experience. The public thread is the wrong place to sort the job. Please contact the owner directly and we will look at it. That reply does not say we were negligent, and it does not offer money. Both of those can still happen after a person looks. They do not happen in the template.",
    ),
    h("Specific beats enthusiastic"),
    p("Thanks for mentioning the same-day quote is a real response. Thanks for choosing us, it means the world to our family is a template, even if a human typed it once and then pasted it forever. Use the detail that is actually in the review. If the review has no detail, keep the reply shorter, not louder."),
    watch(
      "Redact before you draft",
      "A review that mentions a child's routine, a medical situation, or a payment dispute does not get pasted whole into a consumer AI tool. Summarize the public text, or use a business tool whose data terms you have actually read. The customer already published some of it. That does not mean you should upload the rest of the job file.",
    ),
    tip(
      "The owner still approves public replies at the start",
      "Two weeks of approval is enough to learn whether the templates drift. After that, spot-check. Do not start by auto-posting.",
    ),
  ],
  "one-story-many-pieces": [
    p("Most small businesses do not have a content problem. They have one true story a week and no path from that story to the places they already publish. The multiplier is not more ideas. It is five doors from a single fact pattern you can stand behind."),
    h("Five doors"),
    ol([
      "Monday, an email to customers. The story, plainly, and a way to reply if they are in a similar spot.",
      "Tuesday, a short social post. The same fact, fewer words. No invented drama.",
      "Wednesday, a FAQ or a short answer. The question the story actually answers.",
      "Thursday, an owner note. The sentence only you would say, tied to the story.",
      "Friday, a review request to that customer, after the work is done and paid. No discount in exchange for praise.",
    ]),
    example(
      "One water heater, five pieces",
      "Alicia called because the pilot would not stay lit. The tech found rust at the base, recommended a straight replacement rather than a tankless unit, and emailed a price the same afternoon. She approved before dinner. That is enough for a customer email, a short post, an FAQ about when you recommend against tankless, an owner note about pricing before the work starts, and a review request the day after install. Nothing in that list required a new opinion.",
    ),
    h("If you do not have the story, do not manufacture one"),
    p("A FAQ you answered three times this week is a valid source. So is a mistake you fixed, if you can tell it without blaming a customer or a named employee. A fictional testimonial is not a source. Labeling it as an example inside your own notes is fine. Publishing it as a customer is not."),
    watch(
      "One idea, many doors, same facts",
      "The week falls apart when Tuesday's post adds a claim Monday's email did not have. The story is the fence. If a fact is not in it, it does not get added for color.",
    ),
    tip(
      "Keep a source note",
      "One paragraph in a shared doc, dated, is the whole system. The workshop turns that paragraph into the week. Next month you replace the paragraph, not the system.",
    ),
  ],
  "marketing-stays-human": [
    p("Marketing is where fluent nonsense gets expensive. A wrong support answer can be corrected in the thread. A wrong public claim sits there and gets repeated. Some categories stay with a person no matter how good the draft looks."),
    h("Do not hand these over"),
    ul([
      "Claims you cannot prove. Years in business, licenses, star ratings, and results. If it is not on the proof list, it does not publish.",
      "Prices, discounts, and limited-time offers. Those are decisions, not adjectives.",
      "Apologies for a public incident. The owner writes these, or closely edits them, because the facts are still moving.",
      "Anything about a competitor. Even a joke. Especially a joke.",
      "Sensitive weeks. A local tragedy, a staff issue, a lawsuit. The calendar can wait.",
      "A customer's story you do not have permission to tell in that channel.",
    ]),
    example(
      "The post that invented a guarantee",
      "A draft for Field & Parcel said every wholesale order arrives in two days or it's free. The company had never offered that. It sounded decisive, which is why the model liked it. The owner caught it because the proof list did not include a delivery guarantee. The human check is not a formality in marketing. It is the control.",
    ),
    h("What the model can do instead"),
    p("It can propose the cuts, the calendar, and the first drafts from material you provided. It can point out that Thursday's note does not sound like the owner's sentence. It can produce three headlines for a person to choose from. Choosing and publishing remain the company's."),
    tip(
      "A twenty-minute approval",
      "The owner reviews the week in one sitting: five pieces, the proof list open beside them. They are not writing from a blank page. They are refusing anything the story does not support.",
    ),
  ],
  "weekly-content-system": [
    p("A content system that needs a heroic Sunday night will die in a month. The version that survives is small, weekday-shaped, and owned by a person even if that person is you for forty-five minutes."),
    h("A week you can keep"),
    ol([
      "Monday: choose the one story or FAQ. If you do not have one, the week is allowed to be quiet. Silence is better than fiction.",
      "Tuesday: drafts exist for the five doors. The workshop's generator is a starting point, not a publisher.",
      "Wednesday: the owner edits. This is the twenty-minute approval.",
      "Thursday: schedule only what was approved. Do not let a queue publish leftovers you skipped.",
      "Friday: reply to reviews that came in, using the three templates, and send the review request if the customer in the story has finished and paid.",
    ]),
    table(
      ["Measure", "Why", "Skip"],
      [
        ["Did the week happen", "A system that ran", "Follower count"],
        ["Minutes the owner spent", "Whether it fits the business", "How many variations the model offered"],
        ["Replies from actual customers", "The work reached someone", "Impressions with no action"],
        ["Claims we had to pull", "The human check is working", "A vibe that the brand feels elevated"],
      ],
    ),
    example(
      "When the owner is the whole marketing team",
      "That describes a lot of companies in this bootcamp. The system still works if Monday's source is one paragraph and Wednesday's edit is half an hour. It does not work if you add three networks and a blog in the same month. One email list and one social place is a complete version.",
    ),
    tip(
      "Put the owner edit on the calendar",
      "If Wednesday does not have a name and a time, the drafts will pile up and the pile will get posted in a rush. The rush is how the invented guarantee survives.",
    ),
  ],
};
