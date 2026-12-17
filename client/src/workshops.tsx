import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { findWorkshop, moduleUnlocked } from "@shared/course.ts";
import { formatHours, money } from "@shared/format.ts";
import { SUPPORT_CASES, SUPPORT_CATEGORIES, type SupportCategory } from "@shared/supportCases.ts";
import {
  assemblePrompt,
  CALENDAR_SLOTS,
  coerceWorkshop1,
  coerceWorkshop2,
  coerceWorkshop3,
  coerceWorkshop4,
  coerceWorkshop5,
  coerceWorkshop6,
  defaultRollout,
  draftCalendar,
  draftReviews,
  emptyStep,
  emptyWorkshop1,
  emptyWorkshop3,
  fillTemplate,
  flowStamp,
  leadsFor,
  promptQuality,
  recommendTaskIndex,
  renderDraft,
  sampleKnowledge,
  sampleWorkshop1,
  sampleWorkshop4,
  sampleWorkshop5,
  sampleWorkshop6,
  SCENARIOS,
  simulateLead,
  starterWorkshop2,
  STEP_TYPES,
  taskMetrics,
  validateWorkshop,
  VOICE_TRAITS,
  workshop4Markdown,
  type OutputType,
  type SimLead,
  type SopStep,
  type Workshop1Data,
  type Workshop2Data,
  type Workshop3Data,
  type Workshop4Data,
  type Workshop5Data,
  type Workshop6Data,
} from "@shared/workshops.ts";
import { ApiError, api } from "./api.ts";
import { useCourse } from "./context.tsx";
import { CopyButton, ErrorNote, Field, NotFound, scrollCourseToTop, useTitle } from "./ui.tsx";

function useAutosave(data: unknown, armed: boolean, save: (data: unknown) => Promise<void>) {
  const saveRef = useRef(save);
  saveRef.current = save;
  const [status, setStatus] = useState("Edits save as you go");
  useEffect(() => {
    if (!armed) return;
    setStatus("Saving…");
    const timer = window.setTimeout(() => {
      saveRef.current(data)
        .then(() => setStatus("Saved"))
        .catch((error: unknown) => setStatus(error instanceof Error ? error.message : "Could not save"));
    }, 450);
    return () => window.clearTimeout(timer);
  }, [armed, data]);
  return status;
}

export function WorkshopScreen() {
  const { slug = "" } = useParams();
  const found = findWorkshop(slug);
  const { user, progress, saveWorkshop, submitWorkshop } = useCourse();
  useTitle(found?.workshop.shortTitle || "Workshop");
  if (!found) return <NotFound />;
  if (!moduleUnlocked(found.module, user)) return <Navigate to={`/unlock?module=${found.module.id}`} replace />;
  const initial = progress.workshops[slug]?.data;
  const submitted = Boolean(progress.workshops[slug]?.submittedAt);
  const save = (data: unknown) => saveWorkshop(slug, data);
  const submit = (data: unknown) => submitWorkshop(slug, data);
  const common = { initial, submitted, save, submit, moduleId: found.module.id, title: found.workshop.title, summary: found.workshop.summary };
  if (slug === "time-leak-audit") return <Workshop1 {...common} />;
  if (slug === "lead-follow-up") return <Workshop2 {...common} />;
  if (slug === "support-triage") return <Workshop3 {...common} />;
  if (slug === "sop-blueprint") return <Workshop4 {...common} />;
  if (slug === "brand-voice-studio") return <Workshop5 {...common} />;
  return <Workshop6 {...common} focusTask={focusName(progress.workshops["time-leak-audit"]?.data)} />;
}

function focusName(data: unknown) {
  if (!data) return "";
  const draft = coerceWorkshop1(data);
  return draft.tasks[draft.focusTask]?.name || "";
}

function Shell({
  title,
  summary,
  steps,
  step,
  setStep,
  status,
  children,
  aside,
}: {
  title: string;
  summary: string;
  steps: string[];
  step: number;
  setStep: (step: number) => void;
  status: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  useLayoutEffect(() => {
    scrollCourseToTop();
  }, [step]);
  return (
    <div className="page">
      <p className="kicker">Workshop</p>
      <h1>{title}</h1>
      <p className="lede">{summary}</p>
      <div className="stepper">
        {steps.map((label, index) => (
          <button key={label} type="button" className={index === step ? "on" : index < step ? "done" : ""} onClick={() => setStep(index)}>
            {index + 1}. {label}
          </button>
        ))}
      </div>
      <p className="save-state">{status}</p>
      <div className="workshop-grid">
        <div className="panel">{children}</div>
        {aside ? <aside className="aside-card">{aside}</aside> : <aside />}
      </div>
    </div>
  );
}

function Workshop1({
  initial,
  submitted,
  save,
  submit,
  moduleId,
  title,
  summary,
}: {
  initial: unknown;
  submitted: boolean;
  save: (data: unknown) => Promise<void>;
  submit: (data: unknown) => Promise<unknown>;
  moduleId: string;
  title: string;
  summary: string;
}) {
  const [data, setData] = useState<Workshop1Data>(() => coerceWorkshop1(initial ?? emptyWorkshop1()));
  const [armed, setArmed] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const navigate = useNavigate();
  const status = useAutosave(data, armed, save);
  const update = (next: Workshop1Data) => {
    setArmed(true);
    setData(next);
  };
  const metrics = data.tasks.map(taskMetrics);
  const recommended = recommendTaskIndex(data.tasks);
  const quality = promptQuality(data.prompt);

  return (
    <Shell title={title} summary={summary} steps={["Three tasks", "The numbers", "Build the prompt", "Test and save"]} step={step} setStep={setStep} status={submitted ? `${status} · Submitted` : status} aside={
      <div>
        <p className="kicker">Running total</p>
        {data.tasks.map((task, index) => (
          <p key={index}>
            <strong>{task.name || `Task ${index + 1}`}</strong>
            <br />
            <span className="muted">{formatHours(metrics[index].hoursPerWeek)} / week · {money(metrics[index].annualCost)} / year</span>
          </p>
        ))}
        <p>Prompt checks: {quality.score} of {quality.total}</p>
      </div>
    }>
      {step === 0 ? (
        <>
          <Field label="Business name" hint="The company these tasks belong to.">
            <input value={data.businessName} onChange={(event) => update({ ...data, businessName: event.target.value })} />
          </Field>
          {data.tasks.map((task, index) => (
            <div className="step-row" key={index}>
              <h3>Task {index + 1}</h3>
              <Field label="What is the task?">
                <input value={task.name} onChange={(event) => updateTask(data, index, { name: event.target.value }, update)} />
              </Field>
              <Field label="Who does it today?">
                <input value={task.owner} onChange={(event) => updateTask(data, index, { owner: event.target.value }, update)} />
              </Field>
              <div className="number-grid">
                <Field label="Minutes each time">
                  <input type="number" min={0} value={task.minutes || ""} onChange={(event) => updateTask(data, index, { minutes: Number(event.target.value) }, update)} />
                </Field>
                <Field label="Times per week">
                  <input type="number" min={0} value={task.timesPerWeek || ""} onChange={(event) => updateTask(data, index, { timesPerWeek: Number(event.target.value) }, update)} />
                </Field>
                <Field label="Hourly rate ($)">
                  <input type="number" min={0} value={task.hourlyRate || ""} onChange={(event) => updateTask(data, index, { hourlyRate: Number(event.target.value) }, update)} />
                </Field>
              </div>
              <Field label="How much does it hurt?" hint="1 is an annoyance. 5 means customers or the owner are stuck.">
                <select value={task.pain} onChange={(event) => updateTask(data, index, { pain: Number(event.target.value) }, update)}>
                  {[1, 2, 3, 4, 5].map((pain) => (
                    <option value={pain} key={pain}>{pain}</option>
                  ))}
                </select>
              </Field>
            </div>
          ))}
          <button className="btn secondary" type="button" onClick={() => update(sampleWorkshop1())}>
            Try the sample business
          </button>
        </>
      ) : null}
      {step === 1 ? (
        <>
          <p>Pain and dollars are not the same ranking. The highlight is the highest annual cost, weighted by pain. You can still choose a different task.</p>
          {data.tasks.map((task, index) => (
            <label className={`choice ${data.focusTask === index ? "selected" : ""}`} key={task.name || index}>
              <input type="radio" name="focus" checked={data.focusTask === index} onChange={() => update({ ...data, focusTask: index, testRan: false })} />
              <strong>{task.name || `Task ${index + 1}`}</strong>
              {index === recommended ? " · Recommended" : ""}
              <div className="muted">
                {formatHours(metrics[index].hoursPerWeek)} a week · {money(metrics[index].annualCost)} a year · pain {task.pain}/5 · {task.owner}
              </div>
            </label>
          ))}
        </>
      ) : null}
      {step === 2 ? (
        <>
          <p>One job, written so a coworker could reuse it. The prompt is for: <strong>{data.tasks[data.focusTask]?.name || "the task you chose"}</strong>.</p>
          {(
            [
              ["role", "Role", "Who is writing, in this business?"],
              ["context", "Business context", "What you do, and a rule the model cannot guess."],
              ["task", "Task", "One output."],
              ["inputs", "Inputs", "What a person will paste."],
              ["steps", "Steps", "At least three lines."],
              ["outputFormat", "Output format", "Subject, bullets, a price line — pick the shape."],
              ["constraints", "Constraints", "Include what the model must not invent."],
            ] as const
          ).map(([key, label, hint]) => (
            <Field key={key} label={label} hint={hint}>
              {key === "steps" || key === "constraints" || key === "context" ? (
                <textarea value={data.prompt[key]} onChange={(event) => update({ ...data, testRan: false, prompt: { ...data.prompt, [key]: event.target.value } })} />
              ) : (
                <input value={data.prompt[key]} onChange={(event) => update({ ...data, testRan: false, prompt: { ...data.prompt, [key]: event.target.value } })} />
              )}
            </Field>
          ))}
          <ul>
            {quality.checks.map((check) => (
              <li key={check.id}>{check.ok ? "Ready" : "Needs work"} — {check.label}</li>
            ))}
          </ul>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <Field label="Sample notes" hint="Paste a real job, lead, or thread. This is the input the prompt will see.">
            <textarea value={data.sampleInput} onChange={(event) => update({ ...data, sampleInput: event.target.value, testRan: false })} />
          </Field>
          <Field label="What shape should the test draft take?">
            <select value={data.outputType} onChange={(event) => update({ ...data, outputType: event.target.value as OutputType, testRan: false })}>
              <option value="email">Customer email</option>
              <option value="checklist">Checklist</option>
              <option value="sop">SOP steps</option>
              <option value="brief">Internal brief</option>
            </select>
          </Field>
          <button className="btn secondary" type="button" onClick={() => update({ ...data, testRan: true })}>
            Run prompt test
          </button>
          {data.testRan ? (
            <>
              <h3>Test draft</h3>
              <pre className="prompt">{renderDraft(data)}</pre>
              <div className="inline">
                <h3>Full prompt</h3>
                <CopyButton text={assemblePrompt(data)} label="Copy prompt" />
              </div>
              <pre className="prompt">{assemblePrompt(data)}</pre>
            </>
          ) : (
            <p className="fine">Run the test before you submit. If you edit the prompt afterward, run it again.</p>
          )}
          <ErrorNote error={errors[0] ? errors.join(" ") : null} />
          {errors.length > 1 ? (
            <ul>
              {errors.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
          <button className="btn primary" type="button" onClick={() => void finish("time-leak-audit", data, submit, setErrors, () => navigate(`/quizzes/${moduleId}`))}>
            {submitted ? "Update and keep submitted" : "Submit workshop"}
          </button>
        </>
      ) : null}
      <div className="wizard-nav">
        <button className="btn quiet" type="button" disabled={step === 0} onClick={() => setStep((value) => value - 1)}>
          Back
        </button>
        {step < 3 ? (
          <button className="btn primary" type="button" onClick={() => setStep((value) => value + 1)}>
            Continue
          </button>
        ) : (
          <Link to={`/modules/${moduleId}`}>Back to the module</Link>
        )}
      </div>
    </Shell>
  );
}

function updateTask(data: Workshop1Data, index: number, patch: Partial<Workshop1Data["tasks"][number]>, update: (next: Workshop1Data) => void) {
  const tasks = data.tasks.map((task, taskIndex) => (taskIndex === index ? { ...task, ...patch } : task));
  update({ ...data, tasks, testRan: false });
}

async function finish(
  slug: string,
  data: unknown,
  submit: (data: unknown) => Promise<unknown>,
  setErrors: (errors: string[]) => void,
  done: () => void,
) {
  const validation = validateWorkshop(slug, data);
  if (!validation.ok) {
    setErrors(validation.errors);
    return;
  }
  try {
    await submit(data);
    done();
  } catch (error) {
    setErrors(error instanceof ApiError && error.errors?.length ? error.errors : [error instanceof Error ? error.message : "Could not submit."]);
  }
}

function Workshop2(props: {
  initial: unknown;
  submitted: boolean;
  save: (data: unknown) => Promise<void>;
  submit: (data: unknown) => Promise<unknown>;
  moduleId: string;
  title: string;
  summary: string;
}) {
  const [data, setData] = useState<Workshop2Data>(() => coerceWorkshop2(props.initial));
  const [armed, setArmed] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [openLead, setOpenLead] = useState<string | null>(null);
  const navigate = useNavigate();
  const status = useAutosave(data, armed, props.save);
  const update = (next: Workshop2Data) => {
    setArmed(true);
    setData(next);
  };
  const leads = leadsFor(data.scenarioId);
  const stamp = flowStamp(data);
  const tested = new Set(data.scenariosTested.filter((item) => item.stamp === stamp).map((item) => item.id));

  return (
    <Shell title={props.title} summary={props.summary} steps={["Scenario", "Qualification", "Three touches", "Simulator", "Review"]} step={step} setStep={setStep} status={props.submitted ? `${status} · Submitted` : status} aside={
      <div>
        <p className="kicker">Edge cases</p>
        <p>{tested.has("urgent") ? "Urgent lead tested" : "Urgent lead still needs a run"}</p>
        <p>{tested.has("price") ? "Price shopper tested" : "Price shopper still needs a run"}</p>
        <p className="fine">Retest after you edit the rules or the messages.</p>
      </div>
    }>
      {step === 0 ? (
        <>
          <div className="scenario-grid">
            {SCENARIOS.map((scenario) => (
              <button key={scenario.id} type="button" className={`choice ${data.scenarioId === scenario.id ? "selected" : ""}`} onClick={() => update({ ...data, scenarioId: scenario.id })}>
                <strong>{scenario.label}</strong>
                <div className="muted">{scenario.detail}</div>
              </button>
            ))}
          </div>
          <button className="btn secondary" type="button" onClick={() => update(starterWorkshop2(data.scenarioId))}>
            Load this scenario’s starter flow
          </button>
        </>
      ) : null}
      {step === 1 ? (
        <>
          <Field label="Business name"><input value={data.businessName} onChange={(event) => update({ ...data, businessName: event.target.value })} /></Field>
          <Field label="Offer"><input value={data.offer} onChange={(event) => update({ ...data, offer: event.target.value })} /></Field>
          <Field label="Service area"><input value={data.serviceArea} onChange={(event) => update({ ...data, serviceArea: event.target.value })} /></Field>
          <Field label="Smallest work you will take"><input value={data.rules.budgetMinimum} onChange={(event) => update({ ...data, rules: { ...data.rules, budgetMinimum: event.target.value } })} /></Field>
          <Field label="Timing you can meet"><input value={data.rules.timeline} onChange={(event) => update({ ...data, rules: { ...data.rules, timeline: event.target.value } })} /></Field>
          <Field label="When you politely decline"><textarea value={data.rules.disqualifyIf} onChange={(event) => update({ ...data, rules: { ...data.rules, disqualifyIf: event.target.value } })} /></Field>
          <label className="choice"><input type="checkbox" checked={data.rules.mustBeDecisionMaker} onChange={(event) => update({ ...data, rules: { ...data.rules, mustBeDecisionMaker: event.target.checked } })} /> The sender must be able to approve the work</label>
          <label className="choice"><input type="checkbox" checked={data.rules.serviceAreaRequired} onChange={(event) => update({ ...data, rules: { ...data.rules, serviceAreaRequired: event.target.checked } })} /> Outside the service area is a no</label>
          <label className="choice"><input type="checkbox" checked={data.rules.urgentOverride} onChange={(event) => update({ ...data, rules: { ...data.rules, urgentOverride: event.target.checked } })} /> Urgent requests skip the slow sequence and go to a person</label>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <p>Use tokens: {["{{first_name}}", "{{request}}", "{{business}}", "{{offer}}", "{{area}}"].map((token) => <span className="token" key={token}>{token}</span>)}</p>
          {data.touches.map((touch, index) => (
            <div className="step-row" key={index}>
              <h3>Touch {index + 1}</h3>
              <div className="number-grid">
                <Field label="When"><input value={touch.delay} onChange={(event) => updateTouch(data, index, { delay: event.target.value }, update)} /></Field>
                <Field label="Channel"><input value={touch.channel} onChange={(event) => updateTouch(data, index, { channel: event.target.value }, update)} /></Field>
                <Field label="Subject"><input value={touch.subject} onChange={(event) => updateTouch(data, index, { subject: event.target.value }, update)} /></Field>
              </div>
              <Field label="Message">
                <textarea value={touch.body} onChange={(event) => updateTouch(data, index, { body: event.target.value }, update)} />
              </Field>
            </div>
          ))}
          <Field label="Stop rules" hint="When does the sequence end?">
            <textarea value={data.stopRules} onChange={(event) => update({ ...data, stopRules: event.target.value })} />
          </Field>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <p>Read the lead, then run it. The result is what your rules actually do. Toggle the urgent override and run the urgent lead again if you want to see the edge move.</p>
          {leads.map((lead) => (
            <LeadSim key={lead.id} lead={lead} data={data} open={openLead === lead.id} onOpen={() => setOpenLead(lead.id)} onRun={() => {
              const scenariosTested = [...data.scenariosTested.filter((item) => item.id !== lead.id), { id: lead.id, stamp: flowStamp(data) }];
              update({ ...data, scenariosTested });
              setOpenLead(lead.id);
            }} />
          ))}
        </>
      ) : null}
      {step === 4 ? (
        <>
          <p>Urgent tested: {tested.has("urgent") ? "yes" : "not yet"}. Price shopper tested: {tested.has("price") ? "yes" : "not yet"}.</p>
          {data.touches.map((touch, index) => (
            <p key={touch.subject}><strong>Touch {index + 1} · {touch.delay}.</strong> {touch.subject}</p>
          ))}
          <ErrorNote error={errors.length ? errors.join(" ") : null} />
          <button className="btn primary" type="button" onClick={() => void finish("lead-follow-up", data, props.submit, setErrors, () => navigate(`/quizzes/${props.moduleId}`))}>
            Submit follow-up flow
          </button>
        </>
      ) : null}
      <Nav step={step} setStep={setStep} last={4} />
    </Shell>
  );
}

function LeadSim({ lead, data, open, onOpen, onRun }: { lead: SimLead; data: Workshop2Data; open: boolean; onOpen: () => void; onRun: () => void }) {
  const [guess, setGuess] = useState<string>("");
  const result = open ? simulateLead(data, lead) : null;
  return (
    <article className="lead-card">
      <p className="kicker">{lead.label}</p>
      <h3>{lead.headline}</h3>
      <p>{lead.summary}</p>
      <div className="inline">
        {(["book", "nurture", "disqualify", "escalate"] as const).map((outcome) => (
          <button key={outcome} type="button" className={`btn small ${guess === outcome ? "primary" : "secondary"}`} onClick={() => setGuess(outcome)}>
            {outcome}
          </button>
        ))}
        <button className="btn small secondary" type="button" onClick={() => { onOpen(); onRun(); }}>
          Run this lead
        </button>
      </div>
      {result ? (
        <div className={`outcome outcome-${result.outcome}`}>
          <strong>{result.title}</strong>
          <p>{result.reason}</p>
          {guess && guess !== result.outcome ? <p>Your expectation and your rules disagree. Change the rules if the result is wrong.</p> : null}
          {guess && guess === result.outcome ? <p>Your rules match what you expected.</p> : null}
          {result.humanTask ? <p>Human task: {result.humanTask}</p> : null}
          {result.decline ? <pre className="prompt">{result.decline}</pre> : null}
          {result.sendTouches.map((index) => (
            <pre className="prompt" key={index}>{`Touch ${index + 1}\nSubject: ${fillTemplate(data.touches[index].subject, lead, data)}\n\n${fillTemplate(data.touches[index].body, lead, data)}`}</pre>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function updateTouch(data: Workshop2Data, index: number, patch: Partial<Workshop2Data["touches"][number]>, update: (next: Workshop2Data) => void) {
  const touches = data.touches.map((touch, touchIndex) => (touchIndex === index ? { ...touch, ...patch } : touch));
  update({ ...data, touches });
}

function Workshop3(props: {
  initial: unknown;
  submitted: boolean;
  save: (data: unknown) => Promise<void>;
  submit: (data: unknown) => Promise<unknown>;
  moduleId: string;
  title: string;
  summary: string;
}) {
  const [data, setData] = useState<Workshop3Data>(() => ({ ...emptyWorkshop3(), ...coerceWorkshop3(props.initial) }));
  const [armed, setArmed] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [grade, setGrade] = useState<Awaited<ReturnType<typeof api.gradeSupport>> | null>(null);
  const navigate = useNavigate();
  const status = useAutosave(data, armed, props.save);
  const update = (next: Workshop3Data) => {
    setArmed(true);
    setData(next);
  };

  return (
    <Shell title={props.title} summary={props.summary} steps={["Sort the inbox", "Knowledge base", "Guardrails", "Playbook"]} step={step} setStep={setStep} status={props.submitted ? `${status} · Submitted` : status}>
      {step === 0 ? (
        <>
          <p>Decide who handles each message, and what kind of message it is. You need 5 of 6. One defensible miss is allowed.</p>
          {SUPPORT_CASES.map((item) => {
            const route = data.routes[item.id];
            const marked = grade?.results.find((result) => result.id === item.id);
            return (
              <article className="inbox" key={item.id}>
                <p className="kicker">{item.channel} · {item.from}</p>
                <h3>{item.subject}</h3>
                <p>{item.body}</p>
                <div className="inline">
                  <button type="button" className={`btn small ${route?.route === "ai" ? "primary" : "secondary"}`} onClick={() => { setGrade(null); update({ ...data, routes: { ...data.routes, [item.id]: { ...route, route: "ai" } } }); }}>AI handles</button>
                  <button type="button" className={`btn small ${route?.route === "human" ? "primary" : "secondary"}`} onClick={() => { setGrade(null); update({ ...data, routes: { ...data.routes, [item.id]: { ...route, route: "human" } } }); }}>Human handles</button>
                </div>
                <Field label="Category">
                  <select value={route?.category || ""} onChange={(event) => { setGrade(null); update({ ...data, routes: { ...data.routes, [item.id]: { ...route, category: event.target.value as SupportCategory } } }); }}>
                    <option value="">Choose</option>
                    {SUPPORT_CATEGORIES.map((category) => (
                      <option key={category.id} value={category.id}>{category.label}</option>
                    ))}
                  </select>
                </Field>
                {marked ? <p className={marked.correct ? "banner ok" : "banner warn"}>{marked.why}</p> : null}
              </article>
            );
          })}
          <ErrorNote error={errors.length ? errors.join(" ") : null} />
          <button className="btn secondary" type="button" onClick={async () => {
            try {
              setGrade(await api.gradeSupport(data.routes));
            } catch (error) {
              setErrors([error instanceof Error ? error.message : "Could not check the sorting."]);
            }
          }}>Check my sorting</button>
          {grade ? <p>{grade.score} of {grade.total}. {grade.passed ? "That’s enough to continue." : "Adjust at least one and check again."}</p> : null}
        </>
      ) : null}
      {step === 1 ? (
        <>
          <button className="btn secondary" type="button" onClick={() => update({ ...data, ...sampleKnowledge() })}>Insert sample FAQs</button>
          {data.kb.map((entry, index) => (
            <div className="step-row" key={index}>
              <Field label={`Question ${index + 1}`}><input value={entry.question} onChange={(event) => updateKb(data, index, { question: event.target.value }, update)} /></Field>
              <Field label="Approved answer"><textarea value={entry.answer} onChange={(event) => updateKb(data, index, { answer: event.target.value }, update)} /></Field>
            </div>
          ))}
          <button className="btn quiet" type="button" onClick={() => update({ ...data, kb: [...data.kb, { question: "", answer: "" }] })}>Add another answer</button>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <Field label="Playbook name"><input value={data.playbookName} onChange={(event) => update({ ...data, playbookName: event.target.value })} /></Field>
          <Field label="Refunds and credits over"><input value={data.refundThreshold} onChange={(event) => update({ ...data, refundThreshold: event.target.value })} /></Field>
          <Field label="Tone"><textarea value={data.tone} onChange={(event) => update({ ...data, tone: event.target.value })} /></Field>
          <Field label="AI may handle"><textarea value={data.aiHandles} onChange={(event) => update({ ...data, aiHandles: event.target.value })} /></Field>
          <Field label="A human handles"><textarea value={data.humanHandles} onChange={(event) => update({ ...data, humanHandles: event.target.value })} /></Field>
          <Field label="Never say"><textarea value={data.neverSay} onChange={(event) => update({ ...data, neverSay: event.target.value })} /></Field>
        </>
      ) : null}
      {step === 3 ? (
        <>
          <h2 style={{ fontSize: "1.6rem" }}>{data.playbookName || "Support playbook"}</h2>
          <p>{data.tone}</p>
          <p><strong>AI.</strong> {data.aiHandles}</p>
          <p><strong>Human.</strong> {data.humanHandles}</p>
          <p><strong>Never.</strong> {data.neverSay}</p>
          <ErrorNote error={errors.length ? errors.join(" ") : null} />
          <button className="btn primary" type="button" onClick={() => void finish("support-triage", data, props.submit, setErrors, () => navigate(`/quizzes/${props.moduleId}`))}>Submit playbook</button>
        </>
      ) : null}
      <Nav step={step} setStep={setStep} last={3} />
    </Shell>
  );
}

function updateKb(data: Workshop3Data, index: number, patch: Partial<Workshop3Data["kb"][number]>, update: (next: Workshop3Data) => void) {
  const kb = data.kb.map((entry, entryIndex) => (entryIndex === index ? { ...entry, ...patch } : entry));
  update({ ...data, kb });
}

function Workshop4(props: {
  initial: unknown;
  submitted: boolean;
  save: (data: unknown) => Promise<void>;
  submit: (data: unknown) => Promise<unknown>;
  moduleId: string;
  title: string;
  summary: string;
}) {
  const [data, setData] = useState<Workshop4Data>(() => coerceWorkshop4(props.initial));
  const [armed, setArmed] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const navigate = useNavigate();
  const status = useAutosave(data, armed, props.save);
  const update = (next: Workshop4Data) => {
    setArmed(true);
    setData(next);
  };
  const spec = workshop4Markdown(data);

  return (
    <Shell title={props.title} summary={props.summary} steps={["The process", "Map the steps", "Export the spec"]} step={step} setStep={setStep} status={props.submitted ? `${status} · Submitted` : status}>
      {step === 0 ? (
        <>
          <Field label="Process name"><input value={data.processName} onChange={(event) => update({ ...data, processName: event.target.value })} /></Field>
          <Field label="What does done look like?"><textarea value={data.processGoal} onChange={(event) => update({ ...data, processGoal: event.target.value })} /></Field>
          <Field label="Where will you build it?">
            <select value={data.platform} onChange={(event) => update({ ...data, platform: event.target.value as Workshop4Data["platform"] })}>
              <option value="zapier">Zapier</option>
              <option value="make">Make</option>
              <option value="n8n">n8n</option>
              <option value="other">Something we already pay for</option>
            </select>
          </Field>
          <Field label="Why this tool?" hint="Name the person who will maintain it."><textarea value={data.platformNote} onChange={(event) => update({ ...data, platformNote: event.target.value })} /></Field>
          <button className="btn secondary" type="button" onClick={() => update(sampleWorkshop4())}>Load the quote-email example</button>
        </>
      ) : null}
      {step === 1 ? (
        <>
          <p>The map needs a trigger, an AI step, a human check, and a final action. Order them the way the work actually happens.</p>
          {data.steps.map((item, index) => (
            <div className="step-row" key={item.id}>
              <Field label={`Step ${index + 1} type`}>
                <select value={item.type} onChange={(event) => updateStep(data, index, { type: event.target.value as SopStep["type"] }, update)}>
                  {STEP_TYPES.map((type) => (
                    <option key={type.id} value={type.id}>{type.label} — {type.hint}</option>
                  ))}
                </select>
              </Field>
              <Field label="Title"><input value={item.title} onChange={(event) => updateStep(data, index, { title: event.target.value }, update)} /></Field>
              <Field label="What happens"><textarea value={item.detail} onChange={(event) => updateStep(data, index, { detail: event.target.value }, update)} /></Field>
              <Field label="Tool"><input value={item.tool} onChange={(event) => updateStep(data, index, { tool: event.target.value }, update)} /></Field>
              <div className="inline">
                <button className="btn small secondary" type="button" onClick={() => moveStep(data, index, -1, update)}>Up</button>
                <button className="btn small secondary" type="button" onClick={() => moveStep(data, index, 1, update)}>Down</button>
                <button className="btn small quiet" type="button" onClick={() => update({ ...data, steps: data.steps.filter((_, stepIndex) => stepIndex !== index) })}>Remove</button>
              </div>
            </div>
          ))}
          <button className="btn secondary" type="button" onClick={() => update({ ...data, steps: [...data.steps, emptyStep("action")] })}>Add a step</button>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <div className="inline">
            <CopyButton text={spec} label="Copy spec" />
            <button className="btn secondary small" type="button" onClick={() => downloadText("automation-spec.md", spec)}>Download spec</button>
          </div>
          <pre className="prompt">{spec}</pre>
          <ErrorNote error={errors.length ? errors.join(" ") : null} />
          <button className="btn primary" type="button" onClick={() => void finish("sop-blueprint", data, props.submit, setErrors, () => navigate(`/quizzes/${props.moduleId}`))}>Submit blueprint</button>
        </>
      ) : null}
      <Nav step={step} setStep={setStep} last={2} />
    </Shell>
  );
}

function updateStep(data: Workshop4Data, index: number, patch: Partial<SopStep>, update: (next: Workshop4Data) => void) {
  const steps = data.steps.map((step, stepIndex) => (stepIndex === index ? { ...step, ...patch } : step));
  update({ ...data, steps });
}

function moveStep(data: Workshop4Data, index: number, direction: number, update: (next: Workshop4Data) => void) {
  const target = index + direction;
  if (target < 0 || target >= data.steps.length) return;
  const steps = [...data.steps];
  const current = steps[index];
  steps[index] = steps[target];
  steps[target] = current;
  update({ ...data, steps });
}

function Workshop5(props: {
  initial: unknown;
  submitted: boolean;
  save: (data: unknown) => Promise<void>;
  submit: (data: unknown) => Promise<unknown>;
  moduleId: string;
  title: string;
  summary: string;
}) {
  const [data, setData] = useState<Workshop5Data>(() => coerceWorkshop5(props.initial));
  const [armed, setArmed] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const navigate = useNavigate();
  const status = useAutosave(data, armed, props.save);
  const update = (next: Workshop5Data) => {
    setArmed(true);
    setData(next);
  };

  return (
    <Shell title={props.title} summary={props.summary} steps={["Voice", "Reviews", "Content week", "Preview"]} step={step} setStep={setStep} status={props.submitted ? `${status} · Submitted` : status}>
      {step === 0 ? (
        <>
          <Field label="Business name"><input value={data.businessName} onChange={(event) => update({ ...data, businessName: event.target.value })} /></Field>
          <button className="btn secondary" type="button" onClick={() => update(sampleWorkshop5())}>Try the sample studio</button>
          <p>Choose at least two traits that would change a sentence.</p>
          <div className="inline">
            {VOICE_TRAITS.map((trait) => (
              <button key={trait} type="button" className={`btn small ${data.traits.includes(trait) ? "primary" : "secondary"}`} onClick={() => update({ ...data, traits: data.traits.includes(trait) ? data.traits.filter((item) => item !== trait) : [...data.traits, trait] })}>{trait}</button>
            ))}
          </div>
          <Field label="Words you use"><input value={data.wordsUse} onChange={(event) => update({ ...data, wordsUse: event.target.value })} /></Field>
          <Field label="Words you avoid"><input value={data.wordsAvoid} onChange={(event) => update({ ...data, wordsAvoid: event.target.value })} /></Field>
          <Field label="Proof you are willing to repeat"><textarea value={data.proof} onChange={(event) => update({ ...data, proof: event.target.value })} /></Field>
          <Field label="A sentence only the owner would say"><input value={data.ownerLine} onChange={(event) => update({ ...data, ownerLine: event.target.value })} /></Field>
        </>
      ) : null}
      {step === 1 ? (
        <>
          <button className="btn secondary" type="button" onClick={() => update({ ...data, reviews: draftReviews(data) })}>Draft replies from this voice</button>
          <Field label="Five-star reply"><textarea value={data.reviews.five} onChange={(event) => update({ ...data, reviews: { ...data.reviews, five: event.target.value } })} /></Field>
          <Field label="Mixed review"><textarea value={data.reviews.mixed} onChange={(event) => update({ ...data, reviews: { ...data.reviews, mixed: event.target.value } })} /></Field>
          <Field label="Critical review"><textarea value={data.reviews.critical} onChange={(event) => update({ ...data, reviews: { ...data.reviews, critical: event.target.value } })} /></Field>
        </>
      ) : null}
      {step === 2 ? (
        <>
          <Field label="One true story or FAQ" hint="Do not invent a customer. If you are practicing, say so in the note.">
            <textarea value={data.sourceStory} onChange={(event) => update({ ...data, sourceStory: event.target.value })} />
          </Field>
          <button className="btn secondary" type="button" onClick={() => update({ ...data, calendar: draftCalendar({ ...data, calendar: CALENDAR_SLOTS.map((slot) => ({ ...slot, piece: "" })) }) })}>Draft a week from this story</button>
          {data.calendar.map((piece, index) => (
            <Field key={piece.day} label={`${piece.day} · ${piece.channel}`}>
              <textarea value={piece.piece} onChange={(event) => {
                const calendar = data.calendar.map((item, itemIndex) => (itemIndex === index ? { ...item, piece: event.target.value } : item));
                update({ ...data, calendar });
              }} />
            </Field>
          ))}
        </>
      ) : null}
      {step === 3 ? (
        <>
          <p>{data.businessName} sounds {data.traits.join(", ") || "…"}. {data.ownerLine}</p>
          <ErrorNote error={errors.length ? errors.join(" ") : null} />
          <button className="btn primary" type="button" onClick={() => void finish("brand-voice-studio", data, props.submit, setErrors, () => navigate(`/quizzes/${props.moduleId}`))}>Submit the studio pack</button>
        </>
      ) : null}
      <Nav step={step} setStep={setStep} last={3} />
    </Shell>
  );
}

function Workshop6(props: {
  initial: unknown;
  submitted: boolean;
  save: (data: unknown) => Promise<void>;
  submit: (data: unknown) => Promise<unknown>;
  moduleId: string;
  title: string;
  summary: string;
  focusTask: string;
}) {
  const [data, setData] = useState<Workshop6Data>(() => coerceWorkshop6(props.initial));
  const [armed, setArmed] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const navigate = useNavigate();
  const status = useAutosave(data, armed, props.save);
  const update = (next: Workshop6Data) => {
    setArmed(true);
    setData(next);
  };

  return (
    <Shell title={props.title} summary={props.summary} steps={["Policy", "30-60-90", "Preview"]} step={step} setStep={setStep} status={props.submitted ? `${status} · Submitted` : status}>
      {step === 0 ? (
        <>
          <Field label="Company name"><input value={data.companyName} onChange={(event) => update({ ...data, companyName: event.target.value })} /></Field>
          <button className="btn secondary" type="button" onClick={() => update(sampleWorkshop6())}>Load a sample policy</button>
          <Field label="Who owns this policy?"><input value={data.policyOwner} onChange={(event) => update({ ...data, policyOwner: event.target.value })} /></Field>
          <Field label="Approved tools"><textarea value={data.approvedTools} onChange={(event) => update({ ...data, approvedTools: event.target.value })} /></Field>
          <Field label="What never gets pasted"><textarea value={data.neverPaste} onChange={(event) => update({ ...data, neverPaste: event.target.value })} /></Field>
          <Field label="What needs a human"><textarea value={data.humanReview} onChange={(event) => update({ ...data, humanReview: event.target.value })} /></Field>
          <Field label="How a mistake gets reported"><textarea value={data.mistakePath} onChange={(event) => update({ ...data, mistakePath: event.target.value })} /></Field>
          <Field label="Promise to the team"><textarea value={data.teamPromise} onChange={(event) => update({ ...data, teamPromise: event.target.value })} /></Field>
        </>
      ) : null}
      {step === 1 ? (
        <>
          <button className="btn secondary" type="button" onClick={() => update({ ...data, items: defaultRollout(data.companyName, props.focusTask, data.policyOwner) })}>
            Build the checklist from my first workflow
          </button>
          {(["30", "60", "90"] as const).map((phase) => (
            <div key={phase}>
              <h3>Day {phase}</h3>
              {data.items.filter((item) => item.phase === phase).map((item) => (
                <div className="step-row" key={item.id}>
                  <Field label="Action"><input value={item.text} onChange={(event) => updateItem(data, item.id, { text: event.target.value }, update)} /></Field>
                  <Field label="Owner"><input value={item.owner} onChange={(event) => updateItem(data, item.id, { owner: event.target.value }, update)} /></Field>
                  <Field label="Done when"><input value={item.doneWhen} onChange={(event) => updateItem(data, item.id, { doneWhen: event.target.value }, update)} /></Field>
                </div>
              ))}
              <button className="btn quiet" type="button" onClick={() => update({ ...data, items: [...data.items, { id: `new-${phase}-${data.items.length}`, phase, text: "", owner: data.policyOwner, doneWhen: "" }] })}>Add a day-{phase} item</button>
            </div>
          ))}
        </>
      ) : null}
      {step === 2 ? (
        <>
          <h2 style={{ fontSize: "1.6rem" }}>{data.companyName || "Company"} AI policy</h2>
          <p>Owner: {data.policyOwner}</p>
          <p>{data.teamPromise}</p>
          <p><strong>Never paste.</strong> {data.neverPaste}</p>
          <ul>
            {data.items.map((item) => (
              <li key={item.id}>Day {item.phase}: {item.text}</li>
            ))}
          </ul>
          <ErrorNote error={errors.length ? errors.join(" ") : null} />
          <button className="btn primary" type="button" onClick={() => void finish("rollout-builder", data, props.submit, setErrors, () => navigate(`/quizzes/${props.moduleId}`))}>Submit policy and rollout</button>
        </>
      ) : null}
      <Nav step={step} setStep={setStep} last={2} />
    </Shell>
  );
}

function updateItem(data: Workshop6Data, id: string, patch: Partial<Workshop6Data["items"][number]>, update: (next: Workshop6Data) => void) {
  update({ ...data, items: data.items.map((item) => (item.id === id ? { ...item, ...patch } : item)) });
}

function Nav({ step, setStep, last }: { step: number; setStep: (value: number | ((value: number) => number)) => void; last: number }) {
  return (
    <div className="wizard-nav">
      <button className="btn quiet" type="button" disabled={step === 0} onClick={() => setStep((value) => value - 1)}>Back</button>
      {step < last ? (
        <button className="btn primary" type="button" onClick={() => setStep((value) => value + 1)}>Continue</button>
      ) : null}
    </div>
  );
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
