import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { PublicCertificate, PublicUser } from "@shared/course.ts";
import { hasGuestWork } from "@shared/progress.ts";
import { emptyProgress, type ProgressData, type QuizGrade } from "@shared/progress.ts";
import { validateWorkshop } from "@shared/workshops.ts";
import { api, type AppConfig } from "./api.ts";
import { clearGuest, loadGuest, saveGuest } from "./guest.ts";

interface CourseContextValue {
  ready: boolean;
  config: AppConfig;
  user: PublicUser | null;
  progress: ProgressData;
  certificate: PublicCertificate | null;
  notice: string | null;
  refresh: () => Promise<void>;
  signup: (input: { fullName: string; email: string; password: string }) => Promise<void>;
  login: (input: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  updateName: (fullName: string) => Promise<void>;
  completeLesson: (slug: string) => Promise<ProgressData>;
  saveWorkshop: (slug: string, data: unknown) => Promise<void>;
  submitWorkshop: (slug: string, data: unknown) => Promise<ProgressData>;
  submitQuiz: (moduleId: string, answers: number[]) => Promise<{ grade: QuizGrade; progress: ProgressData }>;
  demoUnlock: () => Promise<void>;
  setCertificate: (certificate: PublicCertificate | null) => void;
  replaceProgress: (progress: ProgressData) => void;
}

const CourseContext = createContext<CourseContextValue | null>(null);

const fallbackConfig: AppConfig = {
  courseTitle: "Harborline AI Bootcamp",
  priceUsd: 97,
  compareAtUsd: 297,
  savingsUsd: 200,
  savingsPercent: 67,
  stripeConfigured: false,
  demoCheckout: true,
  publicUrl: "",
};

export function CourseProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState<AppConfig>(fallbackConfig);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [progress, setProgress] = useState<ProgressData>(emptyProgress());
  const [certificate, setCertificate] = useState<PublicCertificate | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const userRef = useRef(user);
  userRef.current = user;

  const refresh = useCallback(async () => {
    const [nextConfig, me] = await Promise.all([api.config(), api.me()]);
    setConfig(nextConfig);
    setUser(me.user);
    if (me.user) {
      const guest = loadGuest();
      let nextProgress = (await api.progress()).progress;
      if (hasGuestWork(guest)) {
        nextProgress = (await api.sync(guest)).progress;
        clearGuest();
        setNotice("Your free-module work is now saved to this account.");
      }
      const cert = await api.certificate();
      setProgress(nextProgress);
      setCertificate(cert.certificate);
    } else {
      setProgress(loadGuest());
      setCertificate(null);
    }
  }, []);

  useEffect(() => {
    refresh()
      .catch((error: unknown) => {
        setNotice(error instanceof Error ? error.message : "Could not load the bootcamp.");
      })
      .finally(() => setReady(true));
  }, [refresh]);

  const adoptAccount = useCallback(async (nextUser: PublicUser) => {
    setUser(nextUser);
    const guest = loadGuest();
    const nextProgress = hasGuestWork(guest) ? (await api.sync(guest)).progress : (await api.progress()).progress;
    if (hasGuestWork(guest)) {
      clearGuest();
      setNotice("Your free-module work is now saved to this account.");
    }
    setProgress(nextProgress);
    setCertificate((await api.certificate()).certificate);
  }, []);

  const value = useMemo<CourseContextValue>(
    () => ({
      ready,
      config,
      user,
      progress,
      certificate,
      notice,
      refresh,
      setCertificate,
      replaceProgress: (next) => {
        setProgress(next);
        if (!userRef.current) saveGuest(next);
      },
      signup: async (input) => {
        const result = await api.signup(input);
        await adoptAccount(result.user);
      },
      login: async (input) => {
        const result = await api.login(input);
        await adoptAccount(result.user);
      },
      logout: async () => {
        await api.logout();
        setUser(null);
        setCertificate(null);
        setProgress(emptyProgress());
      },
      updateName: async (fullName) => {
        const result = await api.updateName(fullName);
        setUser(result.user);
      },
      completeLesson: async (slug) => {
        if (!userRef.current) {
          const next: ProgressData = {
            ...progressRef.current,
            lessons: { ...progressRef.current.lessons, [slug]: { completedAt: new Date().toISOString() } },
          };
          setProgress(next);
          saveGuest(next);
          return next;
        }
        const result = await api.completeLesson(slug);
        setProgress(result.progress);
        return result.progress;
      },
      saveWorkshop: async (slug, data) => {
        if (!userRef.current) {
          const existing = progressRef.current.workshops[slug];
          if (existing?.submittedAt && !validateWorkshop(slug, data).ok) {
            throw new Error("These edits would undo a finished workshop. Fix the gaps before they replace the saved version.");
          }
          const next: ProgressData = {
            ...progressRef.current,
            workshops: {
              ...progressRef.current.workshops,
              [slug]: { data, updatedAt: new Date().toISOString(), submittedAt: existing?.submittedAt },
            },
          };
          setProgress(next);
          saveGuest(next);
          return;
        }
        const result = await api.saveWorkshop(slug, data);
        setProgress((current) => ({
          ...current,
          workshops: { ...current.workshops, [slug]: result.workshop },
        }));
      },
      submitWorkshop: async (slug, data) => {
        const validation = validateWorkshop(slug, data);
        if (!userRef.current) {
          if (!validation.ok) throw new Error(validation.errors[0] || "The workshop still has gaps.");
          const next: ProgressData = {
            ...progressRef.current,
            workshops: {
              ...progressRef.current.workshops,
              [slug]: {
                data,
                updatedAt: new Date().toISOString(),
                submittedAt: progressRef.current.workshops[slug]?.submittedAt || new Date().toISOString(),
              },
            },
          };
          setProgress(next);
          saveGuest(next);
          return next;
        }
        const result = await api.submitWorkshop(slug, data);
        setProgress(result.progress);
        return result.progress;
      },
      submitQuiz: async (moduleId, answers) => {
        const result = await api.submitQuiz(moduleId, answers);
        if (result.persisted && result.progress) {
          setProgress(result.progress);
          return { grade: result.grade, progress: result.progress };
        }
        const previous = progressRef.current.quizzes[moduleId];
        const keepPrevious = previous?.passed && !result.grade.passed;
        const record = keepPrevious
          ? { ...previous, attempts: previous.attempts + 1 }
          : {
              answers,
              correct: result.grade.correct,
              total: result.grade.total,
              passed: result.grade.passed,
              completedAt: new Date().toISOString(),
              attempts: (previous?.attempts ?? 0) + 1,
            };
        const next: ProgressData = {
          ...progressRef.current,
          quizzes: { ...progressRef.current.quizzes, [moduleId]: record },
        };
        setProgress(next);
        saveGuest(next);
        return { grade: result.grade, progress: next };
      },
      demoUnlock: async () => {
        const result = await api.demoCheckout();
        setUser(result.user);
      },
    }),
    [ready, config, user, progress, certificate, notice, refresh, adoptAccount],
  );

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

export function useCourse() {
  const value = useContext(CourseContext);
  if (!value) throw new Error("useCourse must be used inside CourseProvider");
  return value;
}
