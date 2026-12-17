import { Link } from "react-router-dom";
import { COURSE, MODULES } from "@shared/course.ts";
import { formatHours, money } from "@shared/format.ts";
import { recommendTaskIndex, sampleWorkshop1, taskMetrics } from "@shared/workshops.ts";
import { HolidayBanner, HolidayPrice, useTitle } from "../ui.tsx";

const sample = sampleWorkshop1();
const recommended = recommendTaskIndex(sample.tasks);

export function Landing() {
  useTitle(COURSE.title);
  return (
    <div className="page">
      <HolidayBanner />
      <section className="hero">
        <div className="hero-grid">
          <div>
            <p className="eyebrow">Free Preview · Module 1</p>
            <h1>Automate the work that keeps you at the desk after close.</h1>
            <p className="lede">
              Harborline is a hands-on AI bootcamp for owners of service businesses, agencies, shops, and B2B firms. You
              will find the tasks worth automating, build the workflows, and leave with a 90-day rollout your team can
              follow.
            </p>
            <div className="actions">
              <Link className="btn primary" to="/lessons/where-the-hours-go">
                Start Module 1 Free
              </Link>
              <Link className="btn secondary" to="/curriculum">
                See the curriculum
              </Link>
            </div>
            <p className="fine">
              No account required to begin. Holiday Special: <s>${COURSE.compareAtUsd}</s> ${COURSE.priceUsd} once. Not a
              subscription.
            </p>
          </div>
          <aside className="sample-card" aria-label="Sample from the free workshop">
            <header>
              <p className="kicker">Sample from Workshop 1</p>
              <h2 style={{ fontSize: "1.6rem" }}>Where the hours go</h2>
              <p className="muted">Maple Street Plumbing, a worked example. You will enter your own tasks.</p>
            </header>
            {sample.tasks.map((task, index) => {
              const math = taskMetrics(task);
              return (
                <div className="sample-row" key={task.name}>
                  <div>
                    <strong>{task.name}</strong>
                    <div className="muted">
                      {formatHours(math.hoursPerWeek)} a week · pain {task.pain}/5
                    </div>
                  </div>
                  <div>
                    {index === recommended ? <em>{money(math.annualCost)} / yr</em> : <span>{money(math.annualCost)} / yr</span>}
                  </div>
                </div>
              );
            })}
            <p className="fine">The loudest chore is not always the most expensive. The calculator shows both.</p>
          </aside>
        </div>
        <div className="band" aria-label="Who the bootcamp is for">
          {["Service businesses", "Agencies", "Local trades", "E-commerce", "B2B firms"].map((item) => (
            <span className="pill" key={item}>
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">How it runs</p>
          <h2>Lessons for judgment. Workshops for the thing you keep.</h2>
        </div>
        <div className="feature-grid">
          <article className="feature">
            <h3>Self-paced lessons</h3>
            <p>Short, specific, and written for operators. No model trivia. Each lesson ends with something to do this week.</p>
          </article>
          <article className="feature">
            <h3>Hands-on workshops</h3>
            <p>You bring a real task, a real inbox, or a real process. You leave with a prompt, a flow, a spec, or a policy.</p>
          </article>
          <article className="feature">
            <h3>Checkpoint, then the next module</h3>
            <p>Five questions. Pass with four. The capstone compiles everything into one implementation playbook.</p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <p className="kicker">Six modules and a capstone</p>
          <h2>The work, in the order a business can absorb it.</h2>
        </div>
        <div className="syllabus">
          {MODULES.map((module) => (
            <Link
              className="syllabus-item"
              key={module.id}
              to={module.free ? `/modules/${module.id}` : `/unlock?module=${module.id}`}
            >
              <span className="module-no">{module.number}</span>
              <span>
                <h3>{module.title}</h3>
                <p className="muted">{module.promise}</p>
              </span>
              <span className={module.free ? "badge free" : "badge lock"}>{module.free ? "Free Preview" : "Full course"}</span>
            </Link>
          ))}
          <Link className="syllabus-item" to="/unlock?module=capstone">
            <span className="module-no">7</span>
            <span>
              <h3>Your Complete Business AI Implementation Playbook</h3>
              <p className="muted">Every saved workshop, assembled into one plan you can review, print, and run.</p>
            </span>
            <span className="badge lock">Capstone</span>
          </Link>
        </div>
      </section>

      <section className="section split-wide">
        <div>
          <p className="kicker">What you leave with</p>
          <h2>Not a folder of notes. A set of artifacts.</h2>
          <ul className="checklist">
            <li>A time-leak audit with hours, dollars, and a prompt you can paste into the tool you already use</li>
            <li>A lead follow-up flow, tested against an urgent job and a price shopper</li>
            <li>A support playbook: what AI may say, and what a person must handle</li>
            <li>An automation spec in the trigger → AI → human check → action shape</li>
            <li>Review replies and a one-story content week in your voice</li>
            <li>A one-page AI policy and a 30-60-90 rollout</li>
            <li>A certificate with a public verification link when the capstone is done</li>
          </ul>
        </div>
        <aside className="price-card">
          <HolidayPrice />
          <p>One payment. Lifetime access. No tiers. No monthly plan.</p>
          <ul className="checklist">
            <li>All 6 modules and 30 lessons</li>
            <li>6 hands-on workshops</li>
            <li>The 90-day Business AI Implementation Playbook</li>
            <li>A verifiable PDF certificate</li>
          </ul>
          <Link className="btn primary full" to="/lessons/where-the-hours-go">
            Start Module 1 Free
          </Link>
          <p className="fine">Module 1 stays free. Pay ${COURSE.priceUsd} only when you want the rest.</p>
        </aside>
      </section>

      <section className="section faq">
        <h2>Practical questions</h2>
        <details>
          <summary>Do I need to code?</summary>
          <p>
            No. The workshops produce prompts and specs you can run in ChatGPT, Claude, or a no-code tool such as Zapier,
            Make, or n8n. The bootcamp teaches you which box a human still owns.
          </p>
        </details>
        <details>
          <summary>Is Module 1 really free?</summary>
          <p>
            Yes. Every lesson, Workshop 1, and the Module 1 checkpoint are free. You can start as a guest. Create an
            account when you want the work saved to you, not just to this browser.
          </p>
        </details>
        <details>
          <summary>Is there a subscription or a set of plans?</summary>
          <p>
            No. There is one price: ${COURSE.priceUsd} once for the Holiday Special, regularly ${COURSE.compareAtUsd}.
            That is lifetime access to the full bootcamp and the certificate. Module 1 remains free.
          </p>
        </details>
        <details>
          <summary>Will this replace my staff?</summary>
          <p>
            No. The point is to take repetitive drafting, sorting, and reminding off their plate. Pricing, safety, and
            relationships stay with people. The rollout module says that to the team in writing.
          </p>
        </details>
        <details>
          <summary>Can I try the exercises with an example before I use my own numbers?</summary>
          <p>
            Yes. Each workshop can load a sample company, Maple Street Plumbing or a sibling example, so you can see the
            mechanics. Then replace it with your own work. The sample is labeled as a sample.
          </p>
        </details>
      </section>

      <section className="section">
        <h2>Begin with the free module.</h2>
        <p className="lede">Find one expensive, repeating task. Write the prompt. Then decide if the rest of the bootcamp is worth it.</p>
        <Link className="btn primary" to="/lessons/where-the-hours-go">
          Start Module 1 Free
        </Link>
      </section>
    </div>
  );
}
