import assert from "node:assert/strict";
import test from "node:test";
import { MODULES } from "../shared/course.ts";
import { SUPPORT_CASES } from "../shared/supportCases.ts";
import { QUIZZES, SUPPORT_KEY, gradeAnswers, scoreSupport } from "./answerKeys.ts";
import { lessonSlugsWithContent } from "./content/index.ts";
import { isCertificateId, newCertificateId } from "./ids.ts";
import { hashPassword, verifyPassword } from "./passwords.ts";

test("every lesson has a body and every checkpoint has five scored questions", () => {
  const content = new Set(lessonSlugsWithContent());
  for (const module of MODULES) {
    assert.equal(module.lessons.length, 5, module.id);
    assert.equal(QUIZZES[module.id].length, 5, module.id);
    QUIZZES[module.id].forEach((question, index) => {
      assert.equal(question.choices.length, 4);
      assert.ok(question.answer >= 0 && question.answer < 4);
      assert.ok(module.lessons.some((lesson) => lesson.slug === question.lessonSlug), question.lessonSlug);
      assert.ok(content.has(question.lessonSlug));
      assert.ok(content.has(module.lessons[index].slug));
    });
    const perfect = gradeAnswers(module.id, QUIZZES[module.id].map((question) => question.answer));
    assert.equal(perfect.correct, 5);
    assert.equal(perfect.passed, true);
    const missed = gradeAnswers(module.id, QUIZZES[module.id].map((question) => (question.answer + 1) % 4));
    assert.equal(missed.passed, false);
  }
});

test("support grading accepts one miss and rejects two", () => {
  const correct = Object.fromEntries(
    SUPPORT_CASES.map((item) => [item.id, { route: SUPPORT_KEY[item.id].route, category: SUPPORT_KEY[item.id].category }]),
  );
  assert.equal(scoreSupport(correct).passed, true);
  const oneMiss = { ...correct, hours: { route: "human" as const, category: "faq" as const } };
  assert.equal(scoreSupport(oneMiss).score, 5);
  assert.equal(scoreSupport(oneMiss).passed, true);
  const twoMiss = { ...oneMiss, gate: { route: "ai" as const, category: "faq" as const } };
  assert.equal(scoreSupport(twoMiss).passed, false);
});

test("passwords round-trip and certificate ids match the public format", async () => {
  const hash = await hashPassword("correct horse");
  assert.equal(await verifyPassword("correct horse", hash), true);
  assert.equal(await verifyPassword("wrong horse", hash), false);
  const id = newCertificateId(2026);
  assert.equal(isCertificateId(id), true);
  assert.equal(isCertificateId("AIB-2026-OOOOO"), false);
});
