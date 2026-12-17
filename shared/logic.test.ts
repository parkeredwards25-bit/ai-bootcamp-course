import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { COURSE, MODULES, lessonCount, stripeCheckoutLineItem } from "./course.ts";
import { completionGaps, emptyProgress, moduleProgress, nextStep, progressUnits } from "./progress.ts";
import { SUPPORT_CASES } from "./supportCases.ts";
import {
  compilePlaybook,
  promptQuality,
  recommendTaskIndex,
  renderDraft,
  sampleWorkshop1,
  sampleWorkshop2,
  sampleWorkshop3Shell,
  sampleWorkshop4,
  sampleWorkshop5,
  sampleWorkshop6,
  simulateLead,
  leadsFor,
  taskMetrics,
  validateWorkshop,
  validateWorkshop3Shape,
} from "./workshops.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("the course is one free module, six modules, and a single holiday price", () => {
  assert.equal(MODULES.length, 6);
  assert.equal(MODULES.filter((module) => module.free).map((module) => module.id).join(), "foundations");
  assert.equal(lessonCount(), 30);
  assert.equal(new Set(MODULES.flatMap((module) => module.lessons.map((lesson) => lesson.slug))).size, 30);
  assert.equal(COURSE.priceUsd, 97);
  assert.equal(COURSE.priceCents, 9700);
  assert.equal(COURSE.compareAtUsd, 297);
  assert.equal(COURSE.compareAtUsd - COURSE.priceUsd, COURSE.savingsUsd);
  assert.equal(COURSE.savingsPercent, 67);
  const item = stripeCheckoutLineItem();
  assert.equal(item.price_data.unit_amount, 9700);
  assert.equal(item.quantity, 1);
  assert.match(item.price_data.product_data.name, /Holiday Special/);
  assert.equal(JSON.stringify(item).includes("29700"), false);
});

test("time-leak math ranks owner quote time above a louder chore", () => {
  const sample = sampleWorkshop1();
  const quote = taskMetrics(sample.tasks[1]);
  assert.ok(Math.abs(quote.annualCost - 13000) < 1);
  assert.equal(recommendTaskIndex(sample.tasks), 1);
  assert.equal(promptQuality(sample.prompt).score, 7);
  assert.match(renderDraft(sample), /\$1,840/);
  assert.match(renderDraft(sample), /Maple Street Plumbing/);
  const noPrice = { ...sample, sampleInput: "Customer: Alicia Nguyen\nPilot will not stay lit. No figure discussed." };
  assert.match(renderDraft(noPrice), /\[MISSING\]/);
  assert.equal(validateWorkshop("time-leak-audit", sample).ok, true);
});

test("lead simulator respects urgent override and price shoppers", () => {
  const data = sampleWorkshop2();
  assert.equal(validateWorkshop("lead-follow-up", data).ok, true);
  const leads = Object.fromEntries(leadsFor(data.scenarioId).map((lead) => [lead.id, lead]));
  assert.equal(simulateLead(data, leads.urgent).outcome, "escalate");
  assert.equal(simulateLead(data, leads.price).outcome, "nurture");
  assert.equal(simulateLead(data, leads["bad-fit"]).outcome, "disqualify");
  assert.equal(simulateLead(data, leads.strong).outcome, "book");
  const relaxed = {
    ...data,
    rules: { ...data.rules, urgentOverride: false },
    scenariosTested: [],
  };
  assert.equal(simulateLead(relaxed, leads.urgent).outcome, "book");
  assert.match(simulateLead(data, { ...leads.strong, traits: { ...leads.strong.traits, hostile: true } }).reason, /follow-up/i);
});

test("workshop samples meet the submit bar", () => {
  assert.equal(validateWorkshop("sop-blueprint", sampleWorkshop4()).ok, true, validateWorkshop("sop-blueprint", sampleWorkshop4()).errors.join("\n"));
  assert.equal(validateWorkshop("brand-voice-studio", sampleWorkshop5()).ok, true, validateWorkshop("brand-voice-studio", sampleWorkshop5()).errors.join("\n"));
  assert.equal(validateWorkshop("rollout-builder", sampleWorkshop6()).ok, true, validateWorkshop("rollout-builder", sampleWorkshop6()).errors.join("\n"));
  const shell = sampleWorkshop3Shell();
  assert.equal(validateWorkshop3Shape(shell).ok, false);
  for (const item of SUPPORT_CASES) shell.routes[item.id] = { route: "human", category: "complaint" };
  assert.equal(validateWorkshop3Shape(shell).ok, true);
});

test("next step stays inside the free module until the student unlocks", () => {
  const progress = emptyProgress();
  const first = nextStep(progress, false);
  assert.equal(first.kind, "lesson");
  if (first.kind === "lesson") assert.equal(first.locked, false);
  for (const lesson of MODULES[0].lessons) progress.lessons[lesson.slug] = { completedAt: new Date().toISOString() };
  progress.workshops["time-leak-audit"] = { data: sampleWorkshop1(), updatedAt: new Date().toISOString(), submittedAt: new Date().toISOString() };
  progress.quizzes.foundations = { answers: [1], correct: 5, total: 5, passed: true, completedAt: new Date().toISOString(), attempts: 1 };
  assert.equal(moduleProgress(MODULES[0], progress).complete, true);
  const locked = nextStep(progress, false);
  assert.equal(locked.kind, "lesson");
  if (locked.kind === "lesson") {
    assert.equal(locked.locked, true);
    assert.match(locked.href, /unlock/);
  }
  const open = nextStep(progress, true);
  if (open.kind === "lesson") assert.equal(open.locked, false);
  assert.equal(progressUnits(progress).percent < 100, true);
});

test("a finished bootcamp compiles a playbook with no gaps", () => {
  const progress = emptyProgress();
  const now = new Date().toISOString();
  for (const module of MODULES) {
    for (const lesson of module.lessons) progress.lessons[lesson.slug] = { completedAt: now };
    progress.quizzes[module.id] = { answers: [], correct: 5, total: 5, passed: true, completedAt: now, attempts: 1 };
  }
  const samples: Record<string, unknown> = {
    "time-leak-audit": sampleWorkshop1(),
    "lead-follow-up": sampleWorkshop2(),
    "support-triage": sampleWorkshop3Shell(),
    "sop-blueprint": sampleWorkshop4(),
    "brand-voice-studio": sampleWorkshop5(),
    "rollout-builder": sampleWorkshop6(),
  };
  for (const [slug, data] of Object.entries(samples)) {
    progress.workshops[slug] = { data, updatedAt: now, submittedAt: now };
  }
  const playbook = compilePlaybook({ ownerName: "Denise Alvarez", progress, preface: "We start Monday." });
  assert.equal(playbook.ready, true);
  assert.equal(completionGaps(progress).length, 0);
  assert.equal(playbook.businessName, "Maple Street Plumbing");
  assert.ok(playbook.sections.some((section) => section.blocks.some((block) => block.text.includes("We start Monday."))));
  assert.ok(playbook.sections.some((section) => section.title.includes("quote")));
});

test("source copy does not use banned sales language", () => {
  const banned = [/sneak\s+peek/i, /\bpricing tiers?\b/i, /\bbasic plan\b/i, /\bpro plan\b/i, /\benterprise plan\b/i];
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      if (entry === "node_modules" || entry === "dist" || entry === "data" || entry === ".git") continue;
      const full = path.join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (/\.(tsx?|css|html|md|svg|json)$/.test(entry) && entry !== "package-lock.json") files.push(full);
    }
  };
  walk(root);
  const hits: string[] = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    for (const pattern of banned) {
      if (pattern.test(text)) hits.push(`${path.relative(root, file)} matches ${pattern}`);
    }
  }
  assert.deepEqual(hits, []);
});
