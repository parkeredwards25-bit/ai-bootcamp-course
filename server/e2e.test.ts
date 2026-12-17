import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { MODULES } from "../shared/course.ts";
import {
  sampleWorkshop1,
  sampleWorkshop2,
  sampleWorkshop3Shell,
  sampleWorkshop4,
  sampleWorkshop5,
  sampleWorkshop6,
} from "../shared/workshops.ts";
import { QUIZZES, SUPPORT_KEY } from "./answerKeys.ts";

process.env.NODE_ENV = "test";
process.env.DATABASE_PATH = path.join(mkdtempSync(path.join(tmpdir(), "harborline-")), "test.sqlite");
delete process.env.DATABASE_URL;
delete process.env.PUBLIC_URL;
delete process.env.APP_URL;
delete process.env.RENDER_EXTERNAL_URL;
delete process.env.STRIPE_SECRET_KEY;
delete process.env.STRIPE_WEBHOOK_SECRET;

let server: Server;
let base = "";

before(async () => {
  const { createApp } = await import("./app.ts");
  const app = await createApp();
  server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as AddressInfo;
  base = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

function client() {
  let cookie = "";
  return {
    async fetch(pathname: string, init: RequestInit = {}) {
      const headers = new Headers(init.headers);
      if (cookie) headers.set("cookie", cookie);
      if ((init.method ?? "GET") !== "GET") headers.set("X-Harborline-Request", "1");
      if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
      const response = await fetch(base + pathname, { ...init, headers });
      const setCookies = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];
      for (const item of setCookies) {
        const [pair] = item.split(";");
        if (pair.startsWith("hl_session=")) cookie = pair;
        if (pair.startsWith("hl_session=;") || pair === "hl_session=") cookie = "";
      }
      const text = await response.text();
      let json: unknown = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
      return { status: response.status, json, text, headers: response.headers };
    },
  };
}

test("a student can finish module 1, unlock in demo checkout, and earn a certificate", async () => {
  const guest = client();
  const health = await guest.fetch("/api/health");
  assert.equal(health.status, 200);
  assert.equal((health.json as { ok: boolean; database: string }).ok, true);
  assert.equal((health.json as { database: string }).database, "sqlite");
  const config = await guest.fetch("/api/config");
  assert.equal((config.json as { demoCheckout: boolean }).demoCheckout, true);
  assert.equal((config.json as { priceUsd: number }).priceUsd, 97);
  assert.equal((config.json as { compareAtUsd: number }).compareAtUsd, 297);
  assert.match((config.json as { publicUrl: string }).publicUrl, /^http:\/\/127\.0\.0\.1:\d+$/);

  const freeLesson = await guest.fetch("/api/lessons/where-the-hours-go");
  assert.equal(freeLesson.status, 200);
  assert.ok(Array.isArray((freeLesson.json as { blocks: unknown[] }).blocks));
  assert.equal((await guest.fetch("/api/lessons/slow-first-reply")).status, 403);

  const user = client();
  const signup = await user.fetch("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ fullName: "Denise Alvarez", email: "denise@maple.test", password: "harbor-line" }),
  });
  assert.equal(signup.status, 201);

  const sneaky = await user.fetch("/api/progress/sync", {
    method: "POST",
    body: JSON.stringify({ lessons: { "slow-first-reply": { completedAt: new Date().toISOString() } } }),
  });
  assert.equal(sneaky.status, 200);
  assert.equal(Boolean((sneaky.json as { progress: { lessons: Record<string, unknown> } }).progress.lessons["slow-first-reply"]), false);

  for (const lesson of MODULES[0].lessons) {
    const done = await user.fetch(`/api/lessons/${lesson.slug}/complete`, { method: "POST", body: "{}" });
    assert.equal(done.status, 200, lesson.slug);
  }
  const workshop = sampleWorkshop1();
  assert.equal((await user.fetch("/api/workshops/time-leak-audit", { method: "PUT", body: JSON.stringify({ data: workshop }) })).status, 200);
  assert.equal((await user.fetch("/api/workshops/time-leak-audit/submit", { method: "POST", body: JSON.stringify({ data: workshop }) })).status, 200);
  const quiz = await user.fetch("/api/quizzes/foundations", {
    method: "POST",
    body: JSON.stringify({ answers: QUIZZES.foundations.map((question) => question.answer) }),
  });
  assert.equal((quiz.json as { grade: { passed: boolean } }).grade.passed, true);
  assert.equal((await user.fetch("/api/lessons/slow-first-reply")).status, 403);

  const checkout = await user.fetch("/api/checkout", { method: "POST", body: "{}" });
  assert.equal(checkout.status, 200);
  assert.equal((checkout.json as { mode: string; url: string }).mode, "demo");
  assert.equal((checkout.json as { url: string }).url, "/checkout/demo");
  const demo = await user.fetch("/api/checkout/demo", { method: "POST", body: "{}" });
  assert.equal(demo.status, 200);
  assert.equal((demo.json as { user: { purchaseStatus: string } }).user.purchaseStatus, "demo");
  assert.equal((await user.fetch("/api/lessons/slow-first-reply")).status, 200);

  const support = sampleWorkshop3Shell();
  support.routes = Object.fromEntries(
    Object.entries(SUPPORT_KEY).map(([id, key]) => [id, { route: key.route, category: key.category }]),
  );
  const fixtures: Record<string, unknown> = {
    "lead-follow-up": sampleWorkshop2(),
    "support-triage": support,
    "sop-blueprint": sampleWorkshop4(),
    "brand-voice-studio": sampleWorkshop5(),
    "rollout-builder": sampleWorkshop6(),
  };

  for (const module of MODULES.slice(1)) {
    for (const lesson of module.lessons) {
      assert.equal((await user.fetch(`/api/lessons/${lesson.slug}/complete`, { method: "POST", body: "{}" })).status, 200);
    }
    const data = fixtures[module.workshop.slug];
    const submitted = await user.fetch(`/api/workshops/${module.workshop.slug}/submit`, {
      method: "POST",
      body: JSON.stringify({ data }),
    });
    assert.equal(submitted.status, 200, `${module.workshop.slug} ${submitted.text}`);
    const checkpoint = await user.fetch(`/api/quizzes/${module.id}`, {
      method: "POST",
      body: JSON.stringify({ answers: QUIZZES[module.id].map((question) => question.answer) }),
    });
    assert.equal((checkpoint.json as { grade: { passed: boolean } }).grade.passed, true, module.id);
  }

  const capstone = await user.fetch("/api/capstone");
  assert.equal((capstone.json as { playbook: { ready: boolean; businessName: string } }).playbook.ready, true);
  assert.equal((capstone.json as { playbook: { businessName: string } }).playbook.businessName, "Maple Street Plumbing");
  const finished = await user.fetch("/api/capstone", {
    method: "POST",
    body: JSON.stringify({
      reviewed: true,
      confirmedName: "Denise Alvarez",
      preface: "We start with quote emails on Monday.",
    }),
  });
  assert.equal(finished.status, 200, finished.text);
  const certificateId = (finished.json as { certificate: { id: string; fullName: string } }).certificate.id;
  assert.match(certificateId, /^AIB-\d{4}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/);
  assert.equal((finished.json as { certificate: { fullName: string } }).certificate.fullName, "Denise Alvarez");

  const pdf = await user.fetch("/api/certificate/pdf");
  assert.equal(pdf.status, 200);
  assert.equal(pdf.text.slice(0, 5), "%PDF-");
  assert.match(pdf.headers.get("content-type") || "", /pdf/);

  const progress = await user.fetch("/api/progress");
  const saved = (progress.json as { progress: { workshops: Record<string, { data: { businessName?: string } }> } }).progress;
  assert.equal(saved.workshops["time-leak-audit"].data.businessName, "Maple Street Plumbing");

  await user.fetch("/api/auth/logout", { method: "POST", body: "{}" });
  assert.equal((await user.fetch("/api/auth/me")).json && (await user.fetch("/api/auth/me")).status, 200);
  const loggedOut = await user.fetch("/api/certificate");
  assert.equal(loggedOut.status, 401);

  const verify = await guest.fetch(`/api/verify/${certificateId}`);
  assert.equal(verify.status, 200);
  assert.equal((verify.json as { valid: boolean; certificate: { fullName: string } }).valid, true);
  assert.equal((verify.json as { certificate: { fullName: string } }).certificate.fullName, "Denise Alvarez");
  assert.equal(JSON.stringify(verify.json).includes("denise@maple.test"), false);
  const publicPdf = await guest.fetch(`/api/verify/${certificateId}/pdf`);
  assert.equal(publicPdf.text.slice(0, 5), "%PDF-");
  assert.equal((await guest.fetch("/api/verify/not-a-real-id")).status, 404);

  const again = await user.fetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: "denise@maple.test", password: "harbor-line" }),
  });
  assert.equal(again.status, 200);
  assert.equal((again.json as { user: { purchaseStatus: string } }).user.purchaseStatus, "demo");
  assert.equal((await user.fetch(`/api/verify/${certificateId}`)).status, 200);
});
