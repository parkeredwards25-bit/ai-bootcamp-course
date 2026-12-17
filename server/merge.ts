import { MODULES } from "../shared/course.ts";
import { normalizeProgress, type ProgressData, type QuizRecord } from "../shared/progress.ts";
import { validateWorkshop } from "../shared/workshops.ts";
import { gradeAnswers } from "./answerKeys.ts";

const FREE_LESSONS = new Set(MODULES[0].lessons.map((lesson) => lesson.slug));

export function mergeGuestProgress(current: ProgressData, incoming: unknown): ProgressData {
  const guest = normalizeProgress(incoming);
  const next: ProgressData = structuredClone(current);

  for (const [slug, entry] of Object.entries(guest.lessons)) {
    if (!FREE_LESSONS.has(slug)) continue;
    if (!next.lessons[slug]) next.lessons[slug] = entry;
  }

  const workshop = guest.workshops["time-leak-audit"];
  if (workshop) {
    const valid = validateWorkshop("time-leak-audit", workshop.data).ok;
    const existing = next.workshops["time-leak-audit"];
    const guestIsNewer = !existing || workshop.updatedAt >= existing.updatedAt;
    if (!existing) {
      next.workshops["time-leak-audit"] = {
        data: workshop.data,
        updatedAt: workshop.updatedAt,
        submittedAt: valid ? workshop.submittedAt : undefined,
      };
    } else if (guestIsNewer && (valid || !existing.submittedAt)) {
      next.workshops["time-leak-audit"] = {
        data: workshop.data,
        updatedAt: workshop.updatedAt,
        submittedAt: valid ? workshop.submittedAt || existing.submittedAt : existing.submittedAt,
      };
    }
  }

  const quiz = guest.quizzes.foundations;
  if (quiz?.answers.length) {
    const graded = gradeAnswers("foundations", quiz.answers);
    const previous = next.quizzes.foundations;
    const record: QuizRecord = {
      answers: quiz.answers.map((answer) => (typeof answer === "number" ? answer : -1)),
      correct: graded.correct,
      total: graded.total,
      passed: graded.passed,
      completedAt: quiz.completedAt,
      attempts: (previous?.attempts ?? 0) + Math.max(quiz.attempts, 1),
    };
    if (!previous) next.quizzes.foundations = record;
    else if (previous.passed && !graded.passed) next.quizzes.foundations = { ...previous, attempts: previous.attempts + 1 };
    else if (!previous.passed || graded.correct >= previous.correct) next.quizzes.foundations = record;
  }

  return next;
}
