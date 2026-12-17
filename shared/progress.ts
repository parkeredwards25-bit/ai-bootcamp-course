import { CAPSTONE, MODULES, type ModuleId, type ModuleMeta } from "./course.ts";

export interface LessonProgress {
  completedAt: string;
}

export interface WorkshopRecord {
  data: unknown;
  updatedAt: string;
  submittedAt?: string;
}

export interface QuizRecord {
  answers: number[];
  correct: number;
  total: number;
  passed: boolean;
  completedAt: string;
  attempts: number;
}

export interface CapstoneRecord {
  preface: string;
  confirmedName: string;
  reviewed: boolean;
  submittedAt?: string;
}

export interface ProgressData {
  lessons: Record<string, LessonProgress>;
  workshops: Record<string, WorkshopRecord>;
  quizzes: Record<string, QuizRecord>;
  capstone?: CapstoneRecord;
}

export interface Gap {
  id: string;
  label: string;
  href: string;
  moduleId: ModuleId | "capstone";
}

export type NextStep =
  | {
      kind: "lesson";
      slug: string;
      title: string;
      moduleId: ModuleId;
      moduleTitle: string;
      href: string;
      locked: boolean;
    }
  | {
      kind: "workshop";
      slug: string;
      title: string;
      moduleId: ModuleId;
      moduleTitle: string;
      href: string;
      locked: boolean;
    }
  | {
      kind: "quiz";
      moduleId: ModuleId;
      title: string;
      moduleTitle: string;
      href: string;
      locked: boolean;
    }
  | {
      kind: "capstone";
      title: string;
      href: string;
      locked: boolean;
    }
  | {
      kind: "done";
      title: string;
      href: string;
    };

export function emptyProgress(): ProgressData {
  return { lessons: {}, workshops: {}, quizzes: {} };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function normalizeProgress(value: unknown): ProgressData {
  const base = emptyProgress();
  if (!isRecord(value)) return base;
  if (isRecord(value.lessons)) {
    for (const [slug, entry] of Object.entries(value.lessons)) {
      if (isRecord(entry) && typeof entry.completedAt === "string") {
        base.lessons[slug] = { completedAt: entry.completedAt };
      }
    }
  }
  if (isRecord(value.workshops)) {
    for (const [slug, entry] of Object.entries(value.workshops)) {
      if (!isRecord(entry) || typeof entry.updatedAt !== "string") continue;
      const record: WorkshopRecord = { data: entry.data ?? {}, updatedAt: entry.updatedAt };
      if (typeof entry.submittedAt === "string") record.submittedAt = entry.submittedAt;
      base.workshops[slug] = record;
    }
  }
  if (isRecord(value.quizzes)) {
    for (const [moduleId, entry] of Object.entries(value.quizzes)) {
      if (!isRecord(entry) || !Array.isArray(entry.answers)) continue;
      const answers = entry.answers.filter((item): item is number => typeof item === "number");
      base.quizzes[moduleId] = {
        answers,
        correct: typeof entry.correct === "number" ? entry.correct : 0,
        total: typeof entry.total === "number" ? entry.total : answers.length,
        passed: entry.passed === true,
        completedAt: typeof entry.completedAt === "string" ? entry.completedAt : new Date(0).toISOString(),
        attempts: typeof entry.attempts === "number" ? entry.attempts : 1,
      };
    }
  }
  if (isRecord(value.capstone)) {
    base.capstone = {
      preface: typeof value.capstone.preface === "string" ? value.capstone.preface : "",
      confirmedName: typeof value.capstone.confirmedName === "string" ? value.capstone.confirmedName : "",
      reviewed: value.capstone.reviewed === true,
      submittedAt: typeof value.capstone.submittedAt === "string" ? value.capstone.submittedAt : undefined,
    };
  }
  return base;
}

export function hasGuestWork(progress: ProgressData): boolean {
  return (
    Object.keys(progress.lessons).length > 0 ||
    Object.keys(progress.workshops).length > 0 ||
    Object.keys(progress.quizzes).length > 0
  );
}

export function moduleProgress(module: ModuleMeta, progress: ProgressData) {
  const lessonsDone = module.lessons.filter((lesson) => progress.lessons[lesson.slug]).length;
  const workshopSubmitted = Boolean(progress.workshops[module.workshop.slug]?.submittedAt);
  const quiz = progress.quizzes[module.id];
  const quizPassed = Boolean(quiz?.passed);
  return {
    lessonsDone,
    lessonsTotal: module.lessons.length,
    workshopSubmitted,
    quizPassed,
    quizCorrect: quiz?.correct ?? 0,
    complete: lessonsDone === module.lessons.length && workshopSubmitted && quizPassed,
  };
}

export type ModuleCardState = "complete" | "current" | "available" | "locked";

export function moduleCardState(
  module: ModuleMeta,
  progress: ProgressData,
  unlocked: boolean,
): ModuleCardState {
  if (!unlocked) return "locked";
  const status = moduleProgress(module, progress);
  if (status.complete) return "complete";
  const started =
    status.lessonsDone > 0 ||
    status.workshopSubmitted ||
    Boolean(progress.workshops[module.workshop.slug]) ||
    Boolean(progress.quizzes[module.id]);
  return started ? "current" : "available";
}

export function completionGaps(progress: ProgressData): Gap[] {
  const gaps: Gap[] = [];
  for (const module of MODULES) {
    for (const lesson of module.lessons) {
      if (!progress.lessons[lesson.slug]) {
        gaps.push({
          id: lesson.slug,
          label: `Finish “${lesson.title}”`,
          href: `/lessons/${lesson.slug}`,
          moduleId: module.id,
        });
      }
    }
    if (!progress.workshops[module.workshop.slug]?.submittedAt) {
      gaps.push({
        id: module.workshop.slug,
        label: `Submit ${module.workshop.shortTitle}`,
        href: `/workshops/${module.workshop.slug}`,
        moduleId: module.id,
      });
    }
    if (!progress.quizzes[module.id]?.passed) {
      gaps.push({
        id: `quiz-${module.id}`,
        label: `Pass the Module ${module.number} checkpoint`,
        href: `/quizzes/${module.id}`,
        moduleId: module.id,
      });
    }
  }
  return gaps;
}

export function progressUnits(progress: ProgressData): { done: number; total: number; percent: number } {
  let done = 0;
  let total = 0;
  for (const module of MODULES) {
    for (const lesson of module.lessons) {
      total += 1;
      if (progress.lessons[lesson.slug]) done += 1;
    }
    total += 1;
    if (progress.workshops[module.workshop.slug]?.submittedAt) done += 1;
    total += 1;
    if (progress.quizzes[module.id]?.passed) done += 1;
  }
  total += 1;
  if (progress.capstone?.submittedAt) done += 1;
  return { done, total, percent: Math.round((done / total) * 100) };
}

export function modulesCompleteCount(progress: ProgressData): number {
  return MODULES.filter((module) => moduleProgress(module, progress).complete).length;
}

export function nextStep(progress: ProgressData, unlockedPaid: boolean): NextStep {
  for (const module of MODULES) {
    const locked = !module.free && !unlockedPaid;
    for (const lesson of module.lessons) {
      if (!progress.lessons[lesson.slug]) {
        return {
          kind: "lesson",
          slug: lesson.slug,
          title: lesson.title,
          moduleId: module.id,
          moduleTitle: module.title,
          href: locked ? `/unlock?module=${module.id}` : `/lessons/${lesson.slug}`,
          locked,
        };
      }
    }
    if (!progress.workshops[module.workshop.slug]?.submittedAt) {
      return {
        kind: "workshop",
        slug: module.workshop.slug,
        title: module.workshop.title,
        moduleId: module.id,
        moduleTitle: module.title,
        href: locked ? `/unlock?module=${module.id}` : `/workshops/${module.workshop.slug}`,
        locked,
      };
    }
    if (!progress.quizzes[module.id]?.passed) {
      return {
        kind: "quiz",
        moduleId: module.id,
        title: `Module ${module.number} checkpoint`,
        moduleTitle: module.title,
        href: locked ? `/unlock?module=${module.id}` : `/quizzes/${module.id}`,
        locked,
      };
    }
  }
  if (!progress.capstone?.submittedAt) {
    return {
      kind: "capstone",
      title: CAPSTONE.title,
      href: unlockedPaid ? "/capstone" : "/unlock?module=capstone",
      locked: !unlockedPaid,
    };
  }
  return { kind: "done", title: "Certificate of completion", href: "/certificate" };
}

export function continueLabel(step: NextStep): string {
  if (step.kind === "done") return "View your certificate";
  if (step.locked) return "Unlock the full course";
  if (step.kind === "lesson") return "Continue the lesson";
  if (step.kind === "workshop") return "Continue the workshop";
  if (step.kind === "quiz") return "Take the checkpoint";
  return "Open the capstone";
}

export interface QuizResultDetail {
  index: number;
  correct: boolean;
  explanation: string;
  answer: string;
  lessonSlug: string;
}

export interface QuizGrade {
  correct: number;
  total: number;
  passed: boolean;
  recorded: "passed" | "failed" | "failed-kept-previous";
  attempts: number;
  results: QuizResultDetail[];
}
