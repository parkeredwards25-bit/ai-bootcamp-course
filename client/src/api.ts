import type { Block } from "@shared/blocks.ts";
import type { LessonMeta, ModuleId, PublicCertificate, PublicUser } from "@shared/course.ts";
import type { ProgressData, QuizGrade } from "@shared/progress.ts";
import type { SupportRoute } from "@shared/supportCases.ts";
import type { WorkshopRecord } from "@shared/progress.ts";

export interface AppConfig {
  courseTitle: string;
  priceUsd: number;
  compareAtUsd: number;
  savingsUsd: number;
  savingsPercent: number;
  stripeConfigured: boolean;
  demoCheckout: boolean;
  publicUrl: string;
}

export interface LessonPayload {
  lesson: LessonMeta;
  module: { id: ModuleId; number: number; title: string; free: boolean };
  blocks: Block[];
  completed: boolean;
}

export interface QuizQuestion {
  index: number;
  prompt: string;
  choices: string[];
  lessonSlug: string;
}

export interface QuizPayload {
  moduleId: ModuleId;
  title: string;
  passCorrect: number;
  questions: QuizQuestion[];
  previous: { correct: number; total: number; passed: boolean; attempts: number } | null;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  errors?: string[];

  constructor(status: number, message: string, code?: string, errors?: string[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if ((init?.method ?? "GET") !== "GET") headers.set("X-Harborline-Request", "1");
  if (init?.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(path, { ...init, headers, credentials: "include" });
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!response.ok) {
    const body = (data ?? {}) as { error?: string; code?: string; errors?: string[] };
    throw new ApiError(response.status, body.error || "Something went wrong.", body.code, body.errors);
  }
  return data as T;
}

export const api = {
  config: () => request<AppConfig>("/api/config"),
  me: () => request<{ user: PublicUser | null }>("/api/auth/me"),
  signup: (body: { fullName: string; email: string; password: string }) =>
    request<{ user: PublicUser }>("/api/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ user: PublicUser }>("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request<{ ok: boolean }>("/api/auth/logout", { method: "POST", body: "{}" }),
  updateName: (fullName: string) =>
    request<{ user: PublicUser }>("/api/account", { method: "PATCH", body: JSON.stringify({ fullName }) }),
  progress: () => request<{ progress: ProgressData }>("/api/progress"),
  sync: (progress: ProgressData) =>
    request<{ progress: ProgressData }>("/api/progress/sync", { method: "POST", body: JSON.stringify(progress) }),
  lesson: (slug: string) => request<LessonPayload>(`/api/lessons/${slug}`),
  completeLesson: (slug: string) =>
    request<{ progress: ProgressData }>(`/api/lessons/${slug}/complete`, { method: "POST", body: "{}" }),
  saveWorkshop: (slug: string, data: unknown) =>
    request<{ workshop: WorkshopRecord }>(`/api/workshops/${slug}`, { method: "PUT", body: JSON.stringify({ data }) }),
  submitWorkshop: (slug: string, data: unknown) =>
    request<{ workshop: WorkshopRecord; progress: ProgressData }>(`/api/workshops/${slug}/submit`, {
      method: "POST",
      body: JSON.stringify({ data }),
    }),
  gradeSupport: (routes: Record<string, Partial<SupportRoute>>) =>
    request<{
      score: number;
      total: number;
      passed: boolean;
      results: { id: string; correct: boolean; why: string; expectedRoute: "ai" | "human"; expectedCategory: string }[];
    }>("/api/workshops/support-triage/grade", { method: "POST", body: JSON.stringify({ routes }) }),
  quiz: (moduleId: string) => request<QuizPayload>(`/api/quizzes/${moduleId}`),
  submitQuiz: (moduleId: string, answers: number[]) =>
    request<{ grade: QuizGrade; persisted: boolean; progress?: ProgressData }>(`/api/quizzes/${moduleId}`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
  checkout: () => request<{ mode: string; url: string | null }>("/api/checkout", { method: "POST", body: "{}" }),
  demoCheckout: () => request<{ user: PublicUser; mode: string }>("/api/checkout/demo", { method: "POST", body: "{}" }),
  confirmCheckout: (sessionId: string) =>
    request<{ user: PublicUser }>("/api/checkout/confirm", { method: "POST", body: JSON.stringify({ sessionId }) }),
  certificate: () => request<{ certificate: PublicCertificate | null }>("/api/certificate"),
  verify: (id: string) => request<{ valid: boolean; certificate: PublicCertificate }>(`/api/verify/${id}`),
  submitCapstone: (body: { preface: string; confirmedName: string; reviewed: boolean }) =>
    request<{ certificate: PublicCertificate; progress: ProgressData }>("/api/capstone", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export async function downloadPdf(path: string, filename: string) {
  const response = await fetch(path, { credentials: "include" });
  if (!response.ok) throw new Error("Could not download the certificate.");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
