import { randomBytes, randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type NextFunction, type Request, type Response } from "express";
import Stripe from "stripe";
import { COURSE, findLesson, findWorkshop, getModule, hasFullAccess, moduleUnlocked, stripeCheckoutLineItem, type PublicCertificate, type PublicUser } from "../shared/course.ts";
import { completionGaps } from "../shared/progress.ts";
import {
  coerceWorkshop3,
  compilePlaybook,
  validateWorkshop,
  validateWorkshop3Shape,
} from "../shared/workshops.ts";
import { gradeQuiz, publicQuiz, scoreSupport } from "./answerKeys.ts";
import { getLessonContent, lessonSlugsWithContent } from "./content/index.ts";
import {
  createSession,
  createUser,
  deleteSession,
  getCertificateById,
  getCertificateByUser,
  getProgress,
  getSession,
  getUserByEmail,
  getUserById,
  databaseKind,
  initDb,
  insertCertificate,
  markPurchase,
  pingDb,
  refreshSession,
  saveProgress,
  updateFullName,
  type DbCertificate,
  type DbUser,
} from "./db.ts";
import { publicOrigin } from "./origin.ts";
import { isCertificateId, newCertificateId } from "./ids.ts";
import { mergeGuestProgress } from "./merge.ts";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "./passwords.ts";
import { renderCertificatePdf } from "./pdf.ts";

const COOKIE = "hl_session";
const SESSION_MS = Number(process.env.SESSION_DAYS || 30) * 24 * 60 * 60 * 1000;
const hits = new Map<string, { count: number; reset: number }>();

function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const current = hits.get(key);
  if (!current || current.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  current.count += 1;
  return current.count > max;
}

function wrap(fn: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };
}

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    out[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return out;
}

function cookieHeader(value: string, maxAge: number): string {
  const secure = process.env.COOKIE_SECURE === "1" ? "; Secure" : "";
  return `${COOKIE}=${value}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function toPublic(user: DbUser): PublicUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    purchaseStatus: user.purchaseStatus,
    purchasedAt: user.purchasedAt,
  };
}

function toCertificate(row: DbCertificate): PublicCertificate {
  return { id: row.id, fullName: row.fullName, courseTitle: row.courseTitle, issuedAt: row.issuedAt };
}

function cleanEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80 || !/\p{L}/u.test(name)) return null;
  return name;
}

function originOf(req: Request): string {
  return publicOrigin({
    protocol: req.protocol,
    host: req.get("host") || "localhost",
    forwardedProto: req.get("x-forwarded-proto"),
    forwardedHost: req.get("x-forwarded-host"),
  });
}

function stripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key);
}

async function readUser(req: Request): Promise<DbUser | null> {
  const sessionId = parseCookies(req.headers.cookie)[COOKIE];
  if (!sessionId) return null;
  const session = await getSession(sessionId);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() < Date.now()) {
    await deleteSession(sessionId);
    return null;
  }
  if (new Date(session.expiresAt).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000) {
    await refreshSession(sessionId, new Date(Date.now() + SESSION_MS).toISOString());
  }
  return await getUserById(session.userId);
}

async function requireUser(req: Request, res: Response): Promise<DbUser | null> {
  const user = await readUser(req);
  if (!user) {
    res.status(401).json({ error: "Sign in to continue.", code: "AUTH" });
    return null;
  }
  return user;
}

function tooBig(value: unknown): boolean {
  try {
    return JSON.stringify(value).length > 120_000;
  } catch {
    return true;
  }
}

function clientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || "local";
}

async function issueCertificate(user: DbUser): Promise<DbCertificate> {
  const existing = await getCertificateByUser(user.id);
  if (existing) return existing;
  const year = new Date().getUTCFullYear();
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const id = newCertificateId(year);
    if (await getCertificateById(id)) continue;
    const certificate: DbCertificate = {
      id,
      userId: user.id,
      fullName: user.fullName,
      courseTitle: COURSE.certificateTitle,
      issuedAt: new Date().toISOString(),
    };
    await insertCertificate(certificate);
    return certificate;
  }
  throw new Error("Could not issue a certificate id.");
}

export async function createApp() {
  await initDb();
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });

  app.post(
    "/api/stripe/webhook",
    express.raw({ type: "application/json" }),
    wrap(async (req, res) => {
      const stripe = stripeClient();
      const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
      if (!stripe || !secret) {
        res.status(503).json({ error: "Stripe webhooks are not configured." });
        return;
      }
      const signature = req.get("stripe-signature");
      if (!signature) {
        res.status(400).json({ error: "Missing Stripe signature." });
        return;
      }
      let event: Stripe.Event;
      try {
        event = stripe.webhooks.constructEvent(req.body as Buffer, signature, secret);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Invalid webhook.";
        res.status(400).json({ error: message });
        return;
      }
      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        if (userId && session.payment_status === "paid") await markPurchase(userId, "paid", session.id);
      }
      res.json({ received: true });
    }),
  );

  app.use(express.json({ limit: "1mb" }));
  app.use((req, res, next) => {
    if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return next();
    if (req.get("x-harborline-request") !== "1") {
      res.status(403).json({ error: "Refresh the page and try that again.", code: "CSRF" });
      return;
    }
    next();
  });

  app.get(
    "/api/health",
    wrap(async (_req, res) => {
      await pingDb();
      res.json({ ok: true, database: databaseKind(), stripe: Boolean(process.env.STRIPE_SECRET_KEY?.trim()) });
    }),
  );

  app.get("/api/config", (req, res) => {
    const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
    res.json({
      courseTitle: COURSE.title,
      priceUsd: COURSE.priceUsd,
      compareAtUsd: COURSE.compareAtUsd,
      savingsUsd: COURSE.savingsUsd,
      savingsPercent: COURSE.savingsPercent,
      stripeConfigured,
      demoCheckout: !stripeConfigured,
      publicUrl: originOf(req),
    });
  });

  app.get("/api/auth/me", wrap(async (req, res) => {
    const user = await readUser(req);
    res.json({ user: user ? toPublic(user) : null });
  }));

  app.post(
    "/api/auth/signup",
    wrap(async (req, res) => {
      if (limited(`signup:${clientIp(req)}`, 8, 10 * 60 * 1000)) {
        res.status(429).json({ error: "Too many attempts. Wait a few minutes and try again." });
        return;
      }
      const fullName = cleanName(req.body?.fullName);
      const email = cleanEmail(req.body?.email);
      const password = typeof req.body?.password === "string" ? req.body.password : "";
      if (!fullName) {
        res.status(400).json({ error: "Enter the name you want on your certificate." });
        return;
      }
      if (!email) {
        res.status(400).json({ error: "Enter a valid email address." });
        return;
      }
      if (password.length < 8 || password.length > 200) {
        res.status(400).json({ error: "Use at least 8 characters for the password." });
        return;
      }
      if (await getUserByEmail(email)) {
        res.status(409).json({ error: "That email already has an account. Sign in instead." });
        return;
      }
      const user: DbUser = {
        id: randomUUID(),
        email,
        passwordHash: await hashPassword(password),
        fullName,
        purchaseStatus: "none",
        purchasedAt: null,
        stripeCustomerId: null,
        stripeCheckoutSessionId: null,
        createdAt: new Date().toISOString(),
      };
      await createUser(user);
      const sessionId = randomBytes(32).toString("hex");
      await createSession(sessionId, user.id, new Date(Date.now() + SESSION_MS).toISOString());
      res.setHeader("Set-Cookie", cookieHeader(sessionId, SESSION_MS / 1000));
      res.status(201).json({ user: toPublic(user) });
    }),
  );

  app.post(
    "/api/auth/login",
    wrap(async (req, res) => {
      if (limited(`login:${clientIp(req)}`, 12, 10 * 60 * 1000)) {
        res.status(429).json({ error: "Too many attempts. Wait a few minutes and try again." });
        return;
      }
      const email = cleanEmail(req.body?.email);
      const password = typeof req.body?.password === "string" ? req.body.password : "";
      const user = email ? await getUserByEmail(email) : null;
      const match = await verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
      if (!user || !match) {
        res.status(401).json({ error: "Email or password doesn't match." });
        return;
      }
      const sessionId = randomBytes(32).toString("hex");
      await createSession(sessionId, user.id, new Date(Date.now() + SESSION_MS).toISOString());
      res.setHeader("Set-Cookie", cookieHeader(sessionId, SESSION_MS / 1000));
      res.json({ user: toPublic(user) });
    }),
  );

  app.post("/api/auth/logout", wrap(async (req, res) => {
    const sessionId = parseCookies(req.headers.cookie)[COOKIE];
    if (sessionId) await deleteSession(sessionId);
    res.setHeader("Set-Cookie", cookieHeader("", 0));
    res.json({ ok: true });
  }));

  app.patch("/api/account", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    const fullName = cleanName(req.body?.fullName);
    if (!fullName) {
      res.status(400).json({ error: "Enter the name you want on your account." });
      return;
    }
    await updateFullName(user.id, fullName);
    const next = await getUserById(user.id);
    res.json({ user: next ? toPublic(next) : null });
  }));

  app.get("/api/progress", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    res.json({ progress: await getProgress(user.id) });
  }));

  app.post("/api/progress/sync", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    if (tooBig(req.body)) {
      res.status(413).json({ error: "That progress payload is too large." });
      return;
    }
    const merged = mergeGuestProgress(await getProgress(user.id), req.body);
    await saveProgress(user.id, merged);
    res.json({ progress: merged });
  }));

  app.get("/api/lessons/:slug", wrap(async (req, res) => {
    const found = findLesson(req.params.slug);
    const blocks = found ? getLessonContent(found.lesson.slug) : null;
    if (!found || !blocks) {
      res.status(404).json({ error: "That lesson is not in the bootcamp." });
      return;
    }
    const user = await readUser(req);
    if (!moduleUnlocked(found.module, user)) {
      res.status(403).json({ error: "This module is part of the full course.", code: "LOCKED" });
      return;
    }
    const progress = user ? await getProgress(user.id) : null;
    res.json({
      lesson: found.lesson,
      module: { id: found.module.id, number: found.module.number, title: found.module.title, free: found.module.free },
      blocks,
      completed: Boolean(progress?.lessons[found.lesson.slug]),
      contentReady: lessonSlugsWithContent().includes(found.lesson.slug),
    });
  }));

  app.post("/api/lessons/:slug/complete", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    const found = findLesson(req.params.slug);
    if (!found || !getLessonContent(found.lesson.slug)) {
      res.status(404).json({ error: "That lesson is not in the bootcamp." });
      return;
    }
    if (!moduleUnlocked(found.module, user)) {
      res.status(403).json({ error: "This module is part of the full course.", code: "LOCKED" });
      return;
    }
    const progress = await getProgress(user.id);
    if (!progress.lessons[found.lesson.slug]) {
      progress.lessons[found.lesson.slug] = { completedAt: new Date().toISOString() };
      await saveProgress(user.id, progress);
    }
    res.json({ progress });
  }));

  app.put("/api/workshops/:slug", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    const found = findWorkshop(req.params.slug);
    if (!found) {
      res.status(404).json({ error: "That workshop is not in the bootcamp." });
      return;
    }
    if (!moduleUnlocked(found.module, user)) {
      res.status(403).json({ error: "This workshop is part of the full course.", code: "LOCKED" });
      return;
    }
    if (tooBig(req.body?.data)) {
      res.status(413).json({ error: "That workshop is too large to save." });
      return;
    }
    const progress = await getProgress(user.id);
    const existing = progress.workshops[found.workshop.slug];
    const data = req.body?.data ?? {};
    if (existing?.submittedAt && !validateWorkshop(found.workshop.slug, data).ok) {
      res.status(400).json({ error: "These edits would undo a finished workshop. Fix the highlighted gaps first.", errors: validateWorkshop(found.workshop.slug, data).errors });
      return;
    }
    if (existing?.submittedAt && found.workshop.slug === "support-triage") {
      const score = scoreSupport(coerceWorkshop3(data).routes);
      if (!score.passed) {
        res.status(400).json({ error: `Keep at least 5 of 6 messages sorted correctly before saving over the submitted lab. Current score: ${score.score} of 6.` });
        return;
      }
    }
    progress.workshops[found.workshop.slug] = {
      data,
      updatedAt: new Date().toISOString(),
      submittedAt: existing?.submittedAt,
    };
    await saveProgress(user.id, progress);
    res.json({ workshop: progress.workshops[found.workshop.slug] });
  }));

  app.post("/api/workshops/:slug/submit", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    const found = findWorkshop(req.params.slug);
    if (!found) {
      res.status(404).json({ error: "That workshop is not in the bootcamp." });
      return;
    }
    if (!moduleUnlocked(found.module, user)) {
      res.status(403).json({ error: "This workshop is part of the full course.", code: "LOCKED" });
      return;
    }
    const data = req.body?.data ?? {};
    const validation = validateWorkshop(found.workshop.slug, data);
    if (!validation.ok) {
      res.status(400).json({ error: "The workshop still has gaps.", errors: validation.errors });
      return;
    }
    if (found.workshop.slug === "support-triage") {
      const score = scoreSupport(coerceWorkshop3(data).routes);
      if (!score.passed) {
        res.status(400).json({
          error: `Sort at least 5 of 6 messages correctly. Current score: ${score.score} of 6.`,
          score,
        });
        return;
      }
    }
    const progress = await getProgress(user.id);
    const now = new Date().toISOString();
    progress.workshops[found.workshop.slug] = {
      data,
      updatedAt: now,
      submittedAt: progress.workshops[found.workshop.slug]?.submittedAt || now,
    };
    await saveProgress(user.id, progress);
    res.json({ workshop: progress.workshops[found.workshop.slug], progress });
  }));

  app.post("/api/workshops/support-triage/grade", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    const module = getModule("support");
    if (!module || !moduleUnlocked(module, user)) {
      res.status(403).json({ error: "This workshop is part of the full course.", code: "LOCKED" });
      return;
    }
    const shape = validateWorkshop3Shape({ ...(req.body?.data ?? {}), routes: req.body?.routes ?? {} });
    const score = scoreSupport(req.body?.routes ?? {});
    res.json({ ...score, shapeOk: shape.ok, shapeErrors: shape.errors });
  }));

  app.get("/api/quizzes/:moduleId", wrap(async (req, res) => {
    const module = getModule(req.params.moduleId);
    if (!module) {
      res.status(404).json({ error: "That checkpoint is not in the bootcamp." });
      return;
    }
    const user = await readUser(req);
    if (!moduleUnlocked(module, user)) {
      res.status(403).json({ error: "This checkpoint is part of the full course.", code: "LOCKED" });
      return;
    }
    const previous = user ? (await getProgress(user.id)).quizzes[module.id] : null;
    res.json({
      moduleId: module.id,
      title: `Module ${module.number} checkpoint`,
      passCorrect: COURSE.passCorrect,
      questions: publicQuiz(module.id),
      previous: previous
        ? { correct: previous.correct, total: previous.total, passed: previous.passed, attempts: previous.attempts }
        : null,
    });
  }));

  app.post("/api/quizzes/:moduleId", wrap(async (req, res) => {
    const module = getModule(req.params.moduleId);
    if (!module) {
      res.status(404).json({ error: "That checkpoint is not in the bootcamp." });
      return;
    }
    const user = await readUser(req);
    if (!moduleUnlocked(module, user)) {
      res.status(403).json({ error: "This checkpoint is part of the full course.", code: "LOCKED" });
      return;
    }
    if (!user) {
      const grade = gradeQuiz(module.id, req.body?.answers, 0);
      if (!grade) {
        res.status(404).json({ error: "That checkpoint is not in the bootcamp." });
        return;
      }
      res.json({ grade, persisted: false });
      return;
    }
    const progress = await getProgress(user.id);
    const previous = progress.quizzes[module.id];
    const grade = gradeQuiz(module.id, req.body?.answers, previous?.attempts ?? 0, previous);
    if (!grade) {
      res.status(404).json({ error: "That checkpoint is not in the bootcamp." });
      return;
    }
    const answers = Array.isArray(req.body?.answers) ? req.body.answers.filter((item: unknown) => typeof item === "number") : [];
    if (previous?.passed && !grade.passed) {
      progress.quizzes[module.id] = { ...previous, attempts: previous.attempts + 1 };
    } else if (previous?.passed && grade.passed && previous.correct > grade.correct) {
      progress.quizzes[module.id] = { ...previous, attempts: previous.attempts + 1 };
    } else {
      progress.quizzes[module.id] = {
        answers,
        correct: grade.correct,
        total: grade.total,
        passed: grade.passed,
        completedAt: new Date().toISOString(),
        attempts: grade.attempts,
      };
    }
    await saveProgress(user.id, progress);
    res.json({ grade, persisted: true, progress });
  }));

  app.post(
    "/api/checkout",
    wrap(async (req, res) => {
      const user = await requireUser(req, res);
      if (!user) return;
      if (hasFullAccess(user)) {
        res.json({ mode: "already", url: "/dashboard" });
        return;
      }
      const stripe = stripeClient();
      if (!stripe) {
        res.json({ mode: "demo", url: "/checkout/demo" });
        return;
      }
      const priceId = process.env.STRIPE_PRICE_ID?.trim();
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: user.email,
        client_reference_id: user.id,
        metadata: { userId: user.id },
        line_items: [priceId ? { price: priceId, quantity: 1 } : stripeCheckoutLineItem()],
        success_url: `${originOf(req)}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${originOf(req)}/unlock?canceled=1`,
      });
      res.json({ mode: "stripe", url: session.url });
    }),
  );

  app.post("/api/checkout/demo", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    if (stripeClient()) {
      res.status(404).json({ error: "Demo checkout is off because Stripe is configured." });
      return;
    }
    const next = await markPurchase(user.id, "demo", null);
    res.json({ user: next ? toPublic(next) : null, mode: "demo" });
  }));

  app.post(
    "/api/checkout/confirm",
    wrap(async (req, res) => {
      const user = await requireUser(req, res);
      if (!user) return;
      const stripe = stripeClient();
      const sessionId = typeof req.body?.sessionId === "string" ? req.body.sessionId : "";
      if (!stripe || !sessionId) {
        res.status(400).json({ error: "There is no Stripe payment to confirm." });
        return;
      }
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      if (session.metadata?.userId !== user.id || session.payment_status !== "paid") {
        res.status(402).json({ error: "That payment is not complete for this account." });
        return;
      }
      const next = await markPurchase(user.id, "paid", session.id);
      res.json({ user: next ? toPublic(next) : null });
    }),
  );

  app.get("/api/capstone", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    if (!hasFullAccess(user)) {
      res.status(403).json({ error: "The capstone is part of the full course.", code: "LOCKED" });
      return;
    }
    const progress = await getProgress(user.id);
    const playbook = compilePlaybook({
      ownerName: user.fullName,
      progress,
      preface: progress.capstone?.preface,
    });
    const certificate = await getCertificateByUser(user.id);
    res.json({
      playbook,
      capstone: progress.capstone ?? null,
      certificate: certificate ? toCertificate(certificate) : null,
    });
  }));

  app.post("/api/capstone", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    if (!hasFullAccess(user)) {
      res.status(403).json({ error: "The capstone is part of the full course.", code: "LOCKED" });
      return;
    }
    const progress = await getProgress(user.id);
    const gaps = completionGaps(progress);
    const confirmedName = cleanName(req.body?.confirmedName);
    const preface = typeof req.body?.preface === "string" ? req.body.preface.trim().slice(0, 2000) : "";
    if (!req.body?.reviewed) {
      res.status(400).json({ error: "Confirm that you reviewed the playbook before submitting it." });
      return;
    }
    if (!confirmedName) {
      res.status(400).json({ error: "Enter the full name that should appear on the certificate." });
      return;
    }
    if (gaps.length) {
      res.status(400).json({ error: "Finish the remaining lessons, workshops, and checkpoints first.", gaps });
      return;
    }
    await updateFullName(user.id, confirmedName);
    const named = await getUserById(user.id) ?? user;
    progress.capstone = {
      preface,
      confirmedName,
      reviewed: true,
      submittedAt: progress.capstone?.submittedAt || new Date().toISOString(),
    };
    await saveProgress(named.id, progress);
    const certificate = toCertificate(await issueCertificate({ ...named, fullName: confirmedName }));
    res.json({ certificate, progress });
  }));

  app.get("/api/certificate", wrap(async (req, res) => {
    const user = await requireUser(req, res);
    if (!user) return;
    const row = await getCertificateByUser(user.id);
    res.json({ certificate: row ? toCertificate(row) : null });
  }));

  app.get(
    "/api/certificate/pdf",
    wrap(async (req, res) => {
      const user = await requireUser(req, res);
      if (!user) return;
      const row = await getCertificateByUser(user.id);
      if (!row) {
        res.status(404).json({ error: "Finish the capstone to issue your certificate." });
        return;
      }
      await sendPdf(res, toCertificate(row), originOf(req));
    }),
  );

  app.get("/api/verify/:id", wrap(async (req, res) => {
    if (limited(`verify:${clientIp(req)}`, 60, 10 * 60 * 1000)) {
      res.status(429).json({ error: "Too many lookups. Try again shortly." });
      return;
    }
    if (!isCertificateId(req.params.id)) {
      res.status(404).json({ error: "That certificate ID is not valid.", valid: false });
      return;
    }
    const row = await getCertificateById(req.params.id);
    if (!row) {
      res.status(404).json({ error: "No certificate matches that ID.", valid: false });
      return;
    }
    res.json({ valid: true, certificate: toCertificate(row) });
  }));

  app.get(
    "/api/verify/:id/pdf",
    wrap(async (req, res) => {
      if (!isCertificateId(req.params.id)) {
        res.status(404).json({ error: "That certificate ID is not valid." });
        return;
      }
      const row = await getCertificateById(req.params.id);
      if (!row) {
        res.status(404).json({ error: "No certificate matches that ID." });
        return;
      }
      await sendPdf(res, toCertificate(row), originOf(req));
    }),
  );

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found." });
  });

  if (process.env.NODE_ENV === "production") {
    const clientDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist/client");
    app.use(express.static(clientDir, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      res.sendFile(path.join(clientDir, "index.html"), (error) => {
        if (error) next();
      });
    });
  } else if (process.env.NODE_ENV !== "test") {
    const { createServer } = await import("vite");
    const vite = await createServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  }

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error);
    if (res.headersSent) return;
    res.status(500).json({ error: "Something went wrong on our side. Try again." });
  });

  return app;
}

async function sendPdf(res: Response, certificate: PublicCertificate, origin: string) {
  const bytes = await renderCertificatePdf(certificate, `${origin}/verify/${certificate.id}`);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="Harborline-${certificate.id}.pdf"`);
  res.send(Buffer.from(bytes));
}
