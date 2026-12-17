import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import type { Block } from "@shared/blocks.ts";
import { CAPSTONE, COURSE, findLesson, findWorkshop, getModule, hasFullAccess, MODULES, moduleUnlocked, type LessonMeta } from "@shared/course.ts";
import { firstName } from "@shared/format.ts";
import {
  continueLabel,
  moduleCardState,
  moduleProgress,
  modulesCompleteCount,
  nextStep,
  progressUnits,
} from "@shared/progress.ts";
import {
  assemblePrompt,
  coerceWorkshop1,
  coerceWorkshop2,
  coerceWorkshop3,
  coerceWorkshop4,
  coerceWorkshop5,
  coerceWorkshop6,
  taskMetrics,
  workshop4Markdown,
} from "@shared/workshops.ts";
import { money, formatHours } from "@shared/format.ts";
import { ApiError, api, type LessonPayload, type QuizPayload } from "../api.ts";
import { useCourse } from "../context.tsx";
import { Blocks, ErrorNote, HolidayBanner, useTitle } from "../ui.tsx";

export function Curriculum() {
  useTitle("Curriculum");
  const { user } = useCourse();
  return (
    <div className="page">
      <p className="kicker">Curriculum</p>
      <h1>Six modules, then the playbook.</h1>
      <p className="lede">
        Module 1 is a free preview. The Holiday Special is ${COURSE.priceUsd} once for lifetime access to the rest,
        regularly ${COURSE.compareAtUsd}.
      </p>
      <HolidayBanner />
      {MODULES.map((module) => {
        const open = moduleUnlocked(module, user);
        return (
          <section key={module.id} className="section" style={{ paddingTop: "1.2rem" }}>
            <div className="spread">
              <h2>
                {module.number}. {module.title}
              </h2>
              <span className={module.free ? "badge free" : open ? "badge ok" : "badge lock"}>
                {module.free ? "Free Preview" : open ? "Unlocked" : "Full course"}
              </span>
            </div>
            <p>{module.promise}</p>
            <ol>
              {module.lessons.map((lesson) => (
                <li key={lesson.slug}>
                  {open ? <Link to={`/lessons/${lesson.slug}`}>{lesson.title}</Link> : lesson.title}
                  <span className="muted"> · {lesson.minutes} min</span>
                </li>
              ))}
            </ol>
            <p>
              <strong>Workshop:</strong> {module.workshop.title}
            </p>
            {open ? (
              <Link className="btn secondary" to={`/modules/${module.id}`}>
                Open module
              </Link>
            ) : (
              <Link className="btn primary" to={`/unlock?module=${module.id}`}>
                Unlock full course
              </Link>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function Dashboard() {
  const { user, progress } = useCourse();
  const purchased = hasFullAccess(user);
  const units = progressUnits(progress);
  const step = nextStep(progress, purchased);
  const doneModules = modulesCompleteCount(progress);
  useTitle("Dashboard");
  const name = user ? firstName(user.fullName) : "there";

  return (
    <div className="page">
      <p className="kicker">Dashboard</p>
      <h1>{user ? `Welcome back, ${name}.` : "Your desk"}</h1>
      {!user ? (
        <div className="banner note">
          Module 1 progress is saved in this browser. <Link to="/signup">Create a free account</Link> before you switch devices.
        </div>
      ) : null}
      <div className="panel" style={{ marginBottom: "1.2rem" }}>
        <div className="spread">
          <strong>
            {doneModules} of 6 modules complete · {units.percent}% of the bootcamp
          </strong>
          <span className="muted">
            {units.done} / {units.total}
          </span>
        </div>
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${units.percent}%` }} />
        </div>
        <div className="actions">
          <Link className="btn primary" to={step.href}>
            {step.kind === "done" ? "View your certificate" : step.locked ? "Unlock full course" : continueLabel(step)}
          </Link>
          <Link className="btn secondary" to="/artifacts">
            My workshop artifacts
          </Link>
        </div>
        {step.kind !== "done" ? <p className="fine">Next: {step.title}</p> : <p className="fine">The playbook is submitted and your certificate is ready.</p>}
      </div>
      <div className="module-grid">
        {MODULES.map((module) => {
          const unlocked = moduleUnlocked(module, user);
          const state = moduleCardState(module, progress, unlocked);
          const status = moduleProgress(module, progress);
          const href = unlocked ? `/modules/${module.id}` : `/unlock?module=${module.id}`;
          return (
            <Link className={`module-card ${state === "complete" ? "complete" : ""}`} key={module.id} to={href}>
              <div className="spread">
                <span className="kicker">Module {module.number}</span>
                <span className={state === "complete" ? "badge ok" : module.free ? "badge free" : unlocked ? "badge" : "badge lock"}>
                  {state === "complete" ? "Complete" : module.free ? "Free" : unlocked ? "Unlocked" : "Locked"}
                </span>
              </div>
              <h3>{module.title}</h3>
              <p className="muted">
                {status.lessonsDone}/{status.lessonsTotal} lessons
                {status.workshopSubmitted ? " · workshop in" : ""}
                {status.quizPassed ? " · checkpoint passed" : ""}
              </p>
            </Link>
          );
        })}
        <Link className="module-card" to={purchased ? "/capstone" : "/unlock?module=capstone"}>
          <div className="spread">
            <span className="kicker">Capstone</span>
            <span className={progress.capstone?.submittedAt ? "badge ok" : purchased ? "badge" : "badge lock"}>
              {progress.capstone?.submittedAt ? "Complete" : purchased ? "Open" : "Locked"}
            </span>
          </div>
          <h3>{CAPSTONE.title}</h3>
          <p className="muted">{CAPSTONE.summary}</p>
        </Link>
      </div>
    </div>
  );
}

export function ModulePage() {
  const { moduleId } = useParams();
  const module = getModule(moduleId || "");
  const { user, progress } = useCourse();
  useTitle(module ? module.title : "Module");
  if (!module) return <Navigate to="/curriculum" replace />;
  if (!moduleUnlocked(module, user)) return <Navigate to={`/unlock?module=${module.id}`} replace />;
  const status = moduleProgress(module, progress);
  const next = nextStep(progress, hasFullAccess(user));

  return (
    <div className="page narrow">
      <p className="crumbs">
        <Link to="/curriculum">Curriculum</Link> · Module {module.number}
      </p>
      <div className="spread">
        <h1>{module.title}</h1>
        {module.free ? <span className="badge free">Free Preview</span> : <span className="badge ok">Unlocked</span>}
      </div>
      <p className="lede">{module.promise}</p>
      {status.complete ? <div className="banner ok">This module is complete.</div> : null}
      <ol>
        {module.lessons.map((lesson, index) => (
          <li key={lesson.slug}>
            <Link to={`/lessons/${lesson.slug}`}>{lesson.title}</Link>
            <span className="muted"> · {lesson.minutes} min</span>
            {progress.lessons[lesson.slug] ? <span className="badge ok">Done</span> : <span className="muted"> · Lesson {index + 1}</span>}
            <div className="fine">{lesson.summary}</div>
          </li>
        ))}
      </ol>
      <div className="panel">
        <p className="kicker">Workshop</p>
        <h2 style={{ fontSize: "1.5rem" }}>{module.workshop.title}</h2>
        <p>{module.workshop.summary}</p>
        <Link className="btn secondary" to={`/workshops/${module.workshop.slug}`}>
          {status.workshopSubmitted ? "Review workshop" : "Open workshop"}
        </Link>
      </div>
      <div className="panel" style={{ marginTop: "0.8rem" }}>
        <p className="kicker">Checkpoint</p>
        <h2 style={{ fontSize: "1.5rem" }}>Module {module.number} quiz</h2>
        <p>Five questions. Pass with four. You can retry.</p>
        {status.quizPassed ? <p className="badge ok">Passed</p> : null}
        <Link className="btn secondary" to={`/quizzes/${module.id}`}>
          {status.quizPassed ? "Review checkpoint" : "Take the checkpoint"}
        </Link>
      </div>
      <div className="actions">
        <Link className="btn primary" to={next.href}>
          {continueLabel(next)}
        </Link>
      </div>
    </div>
  );
}

function nextHref(lesson: LessonMeta, progressLessons: Record<string, unknown>, workshopSubmitted: boolean, quizPassed: boolean, purchased: boolean) {
  const found = findLesson(lesson.slug);
  if (!found) return "/dashboard";
  const { module } = found;
  for (const item of module.lessons) {
    if (!progressLessons[item.slug]) return `/lessons/${item.slug}`;
  }
  if (!workshopSubmitted) return `/workshops/${module.workshop.slug}`;
  if (!quizPassed) return `/quizzes/${module.id}`;
  const upcoming = MODULES[module.number];
  if (!upcoming) return purchased ? "/capstone" : "/unlock?module=capstone";
  return purchased || upcoming.free ? `/modules/${upcoming.id}` : `/unlock?module=${upcoming.id}&completed=${module.id}`;
}

export function LessonPage() {
  const { slug = "" } = useParams();
  const { progress, user, completeLesson } = useCourse();
  const [payload, setPayload] = useState<LessonPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const found = findLesson(slug);
  useTitle(found?.lesson.title || "Lesson");

  useEffect(() => {
    let cancel = false;
    setPayload(null);
    setError(null);
    api
      .lesson(slug)
      .then((lesson) => {
        if (!cancel) setPayload(lesson);
      })
      .catch((caught: unknown) => {
        if (cancel) return;
        if (caught instanceof ApiError && caught.code === "LOCKED") {
          const moduleId = found?.module.id;
          navigate(moduleId ? `/unlock?module=${moduleId}` : "/unlock", { replace: true });
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not open the lesson.");
      });
    return () => {
      cancel = true;
    };
  }, [slug, navigate, found?.module.id]);

  if (!found && error) {
    return (
      <div className="page narrow">
        <h1>Lesson not found</h1>
        <Link to="/curriculum">Back to the curriculum</Link>
      </div>
    );
  }

  const done = Boolean(progress.lessons[slug]);
  const blocks: Block[] = payload?.blocks ?? [];

  return (
    <div className="page narrow">
      <p className="crumbs">
        {found ? (
          <>
            <Link to={`/modules/${found.module.id}`}>Module {found.module.number}</Link>
            {" · "}
            Lesson {found.module.lessons.findIndex((lesson) => lesson.slug === slug) + 1} of {found.module.lessons.length}
            {found.module.free ? " · Free Preview" : ""}
          </>
        ) : (
          "Lesson"
        )}
      </p>
      <h1>{found?.lesson.title || "Lesson"}</h1>
      {found ? <p className="lede">{found.lesson.summary}</p> : null}
      {!user && found?.module.free ? (
        <div className="banner note">
          You’re in the free module. Progress stays in this browser until you <Link to="/signup">create an account</Link>.
        </div>
      ) : null}
      <ErrorNote error={error} />
      {!payload && !error ? <p className="loading">Loading the lesson…</p> : null}
      {payload ? <Blocks blocks={blocks} /> : null}
      {payload ? (
        <div className="lesson-foot">
          <span className="fine">{found?.lesson.minutes} min read</span>
          {done ? (
            <Link className="btn primary" to={nextHref(found!.lesson, progress.lessons, Boolean(progress.workshops[found!.module.workshop.slug]?.submittedAt), Boolean(progress.quizzes[found!.module.id]?.passed), hasFullAccess(user))}>
              Continue
            </Link>
          ) : (
            <button
              className="btn primary"
              type="button"
              onClick={async () => {
                const next = await completeLesson(slug);
                const module = found!.module;
                navigate(
                  nextHref(
                    found!.lesson,
                    next.lessons,
                    Boolean(next.workshops[module.workshop.slug]?.submittedAt),
                    Boolean(next.quizzes[module.id]?.passed),
                    hasFullAccess(user),
                  ),
                );
              }}
            >
              Mark complete and continue
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function QuizPage() {
  const { moduleId = "" } = useParams();
  const module = getModule(moduleId);
  const { user, progress, submitQuiz } = useCourse();
  const [payload, setPayload] = useState<QuizPayload | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Awaited<ReturnType<typeof submitQuiz>> | null>(null);
  const navigate = useNavigate();
  useTitle(module ? `Module ${module.number} checkpoint` : "Checkpoint");

  useEffect(() => {
    if (!module) return;
    if (!moduleUnlocked(module, user)) {
      navigate(`/unlock?module=${module.id}`, { replace: true });
      return;
    }
    api
      .quiz(module.id)
      .then(setPayload)
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : "Could not open the checkpoint."));
  }, [module, user, navigate]);

  if (!module) return <Navigate to="/curriculum" replace />;

  const stored = result?.progress.quizzes[module.id] || progress.quizzes[module.id];

  return (
    <div className="page narrow">
      <p className="crumbs">
        <Link to={`/modules/${module.id}`}>Module {module.number}</Link> · Checkpoint
      </p>
      <h1>Module {module.number} checkpoint</h1>
      <p>Answer all five. You need 4 correct to pass. A later miss does not erase a pass.</p>
      {stored?.passed ? <div className="banner ok">Passed — {stored.correct} of {stored.total}.</div> : null}
      <ErrorNote error={error} />
      {payload ? (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (payload.questions.some((question) => answers[question.index] === undefined)) {
              setError("Answer every question before submitting.");
              return;
            }
            setError(null);
            try {
              const graded = await submitQuiz(module.id, answers);
              setResult(graded);
              const status = moduleProgress(module, graded.progress);
              if (graded.grade.passed && status.complete && module.free && !hasFullAccess(user)) {
                window.setTimeout(() => navigate("/unlock?completed=foundations"), 600);
              }
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : "Could not grade the checkpoint.");
            }
          }}
        >
          <div className="quiz-list">
            {payload.questions.map((question) => (
              <section className="quiz-question" key={question.index} aria-labelledby={`q-label-${question.index}`}>
                <p className="quiz-prompt" id={`q-label-${question.index}`}>
                  {question.index + 1}. {question.prompt}
                </p>
                <div className="quiz-options" role="radiogroup" aria-labelledby={`q-label-${question.index}`}>
                  {question.choices.map((choice, choiceIndex) => (
                    <label className={`choice ${answers[question.index] === choiceIndex ? "selected" : ""}`} key={choice}>
                      <input
                        type="radio"
                        name={`q-${question.index}`}
                        checked={answers[question.index] === choiceIndex}
                        onChange={() => {
                          const next = [...answers];
                          next[question.index] = choiceIndex;
                          setAnswers(next);
                        }}
                      />
                      {choice}
                    </label>
                  ))}
                  {result ? (
                    <p className={result.grade.results[question.index]?.correct ? "banner ok" : "banner warn"}>
                      {result.grade.results[question.index]?.correct ? "Correct. " : `The answer we were looking for: ${result.grade.results[question.index]?.answer}. `}
                      {result.grade.results[question.index]?.explanation}{" "}
                      <Link to={`/lessons/${question.lessonSlug}`}>Review the lesson</Link>
                    </p>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
          <button className="btn primary" type="submit">
            {result ? "Submit again" : "Submit checkpoint"}
          </button>
          {result ? (
            <p>
              This attempt: {result.grade.correct} of {result.grade.total}.{" "}
              {result.grade.passed ? "That’s a pass." : "You need 4 of 5. Adjust the answers and try again."}
              {result.grade.recorded === "failed-kept-previous" ? " Your earlier passing score still counts." : ""}
            </p>
          ) : null}
        </form>
      ) : (
        <p className="loading">Loading questions…</p>
      )}
    </div>
  );
}

export function ArtifactsPage() {
  const { progress } = useCourse();
  useTitle("Workshop artifacts");
  return (
    <div className="page">
      <p className="kicker">Library</p>
      <h1>My workshop artifacts</h1>
      <p className="lede">Everything you have built so far. Open one to reread it, or go back into the workshop to edit.</p>
      <div className="module-grid">
        {MODULES.map((module) => {
          const record = progress.workshops[module.workshop.slug];
          return (
            <article className="module-card" key={module.workshop.slug}>
              <p className="kicker">Module {module.number}</p>
              <h3>{module.workshop.shortTitle}</h3>
              <p className="muted">{record?.submittedAt ? "Submitted" : record ? "Draft saved" : "Not started"}</p>
              <div className="inline">
                {record ? (
                  <Link className="btn secondary small" to={`/artifacts/${module.workshop.slug}`}>
                    Read
                  </Link>
                ) : null}
                <Link className="btn quiet small" to={`/workshops/${module.workshop.slug}`}>
                  {record ? "Edit" : "Start"}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function ArtifactPage() {
  const { slug = "" } = useParams();
  const found = findWorkshop(slug);
  const { progress } = useCourse();
  const record = progress.workshops[slug];
  useTitle(found?.workshop.shortTitle || "Artifact");
  if (!found) return <Navigate to="/artifacts" replace />;
  if (!record) {
    return (
      <div className="page narrow">
        <h1>{found.workshop.title}</h1>
        <p>Nothing saved yet.</p>
        <Link className="btn primary" to={`/workshops/${slug}`}>
          Start the workshop
        </Link>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <p className="crumbs">
        <Link to="/artifacts">Artifacts</Link> · {found.workshop.shortTitle}
      </p>
      <h1>{found.workshop.title}</h1>
      <p className="fine">{record.submittedAt ? `Submitted ${new Date(record.submittedAt).toLocaleString()}` : "Draft"}</p>
      <ArtifactBody slug={slug} data={record.data} />
      <Link className="btn secondary" to={`/workshops/${slug}`}>
        Edit in the workshop
      </Link>
    </div>
  );
}

function ArtifactBody({ slug, data }: { slug: string; data: unknown }) {
  if (slug === "time-leak-audit") {
    const draft = coerceWorkshop1(data);
    return (
      <div className="panel">
        <p>{draft.businessName}</p>
        {draft.tasks.map((task, index) => {
          const math = taskMetrics(task);
          return (
            <p key={task.name}>
              {index === draft.focusTask ? "Start here: " : ""}
              {task.name} — {formatHours(math.hoursPerWeek)} a week, {money(math.annualCost)} a year
            </p>
          );
        })}
        <pre className="prompt">{assemblePrompt(draft)}</pre>
      </div>
    );
  }
  if (slug === "lead-follow-up") {
    const draft = coerceWorkshop2(data);
    return (
      <div className="panel">
        <p>
          {draft.businessName} — {draft.offer}
        </p>
        {draft.touches.map((touch, index) => (
          <section key={touch.subject}>
            <h3>
              Touch {index + 1}: {touch.subject}
            </h3>
            <p style={{ whiteSpace: "pre-wrap" }}>{touch.body}</p>
          </section>
        ))}
      </div>
    );
  }
  if (slug === "support-triage") {
    const draft = coerceWorkshop3(data);
    return (
      <div className="panel">
        <h2 style={{ fontSize: "1.5rem" }}>{draft.playbookName}</h2>
        <p>{draft.tone}</p>
        <p>
          <strong>AI handles.</strong> {draft.aiHandles}
        </p>
        <p>
          <strong>A human handles.</strong> {draft.humanHandles}
        </p>
        <ul>
          {draft.kb.map((entry) => (
            <li key={entry.question}>
              <strong>{entry.question}</strong> {entry.answer}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (slug === "sop-blueprint") {
    const draft = coerceWorkshop4(data);
    return <pre className="prompt">{workshop4Markdown(draft)}</pre>;
  }
  if (slug === "brand-voice-studio") {
    const draft = coerceWorkshop5(data);
    return (
      <div className="panel">
        <p>
          {draft.businessName} sounds {draft.traits.join(", ")}.
        </p>
        <p>{draft.ownerLine}</p>
        {draft.calendar.map((piece) => (
          <section key={piece.day}>
            <h3>
              {piece.day} · {piece.channel}
            </h3>
            <p style={{ whiteSpace: "pre-wrap" }}>{piece.piece}</p>
          </section>
        ))}
      </div>
    );
  }
  const draft = coerceWorkshop6(data);
  return (
    <div className="panel">
      <h2 style={{ fontSize: "1.5rem" }}>{draft.companyName} AI policy</h2>
      <p>Owner: {draft.policyOwner}</p>
      <p>
        <strong>Never paste.</strong> {draft.neverPaste}
      </p>
      <ul>
        {draft.items.map((item) => (
          <li key={item.id}>
            Day {item.phase}: {item.text} ({item.owner})
          </li>
        ))}
      </ul>
    </div>
  );
}
