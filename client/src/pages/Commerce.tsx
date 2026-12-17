import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { COURSE, getModule, hasFullAccess, MODULES } from "@shared/course.ts";
import { ApiError, api } from "../api.ts";
import { useCourse } from "../context.tsx";
import { ErrorNote, HolidayBanner, HolidayPrice, useTitle } from "../ui.tsx";
import { AuthForm } from "./Auth.tsx";

export function UnlockPage() {
  const { user, config, progress } = useCourse();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const requested = getModule(params.get("module") || "");
  const finishedFree = Boolean(progress.quizzes.foundations?.passed && progress.workshops["time-leak-audit"]?.submittedAt);
  useTitle("Unlock the full course");

  if (hasFullAccess(user)) return <Navigate to="/dashboard" replace />;

  async function checkout() {
    setBusy(true);
    setError(null);
    try {
      const result = await api.checkout();
      if (result.mode === "already" || !result.url) {
        navigate("/dashboard");
        return;
      }
      if (result.mode === "stripe") {
        window.location.href = result.url;
        return;
      }
      navigate(result.url);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Could not start checkout.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <HolidayBanner />
      <div className="split-wide">
        <div>
          <p className="kicker">Unlock full course</p>
          <h1>{finishedFree ? "Module 1 is complete." : "The rest of the bootcamp is one purchase."}</h1>
          <p className="lede">
            {requested
              ? `${requested.title} is part of the full course. `
              : params.get("module") === "capstone"
                ? "The capstone playbook is part of the full course. "
                : ""}
            ${COURSE.priceUsd} once, regularly ${COURSE.compareAtUsd}, covers all 6 modules, 30 lessons, 6 hands-on
            workshops, the 90-day playbook, and a verifiable certificate.
          </p>
          {requested ? (
            <div className="panel">
              <p className="kicker">Module {requested.number}</p>
              <h2 style={{ fontSize: "1.6rem" }}>{requested.title}</h2>
              <p>{requested.promise}</p>
              <ul>
                {requested.lessons.map((lesson) => (
                  <li key={lesson.slug}>{lesson.title}</li>
                ))}
                <li>{requested.workshop.title}</li>
              </ul>
            </div>
          ) : (
            <ul className="checklist">
              {MODULES.filter((module) => !module.free).map((module) => (
                <li key={module.id}>
                  Module {module.number}: {module.title}
                </li>
              ))}
              <li>Final capstone: your complete implementation playbook</li>
              <li>Certificate of completion</li>
            </ul>
          )}
          <p className="fine">Module 1 stays free. You can review it anytime. There is no subscription and no second plan.</p>
        </div>
        <aside className="price-card">
          <HolidayPrice />
          <p>Lifetime access. One payment. No tiers.</p>
          {!user ? (
            <>
              <p>Create an account first so the purchase and your Module 1 work stay together.</p>
              <div className="inline" style={{ marginBottom: "0.8rem" }}>
                <button className={`btn small ${mode === "signup" ? "primary" : "secondary"}`} type="button" onClick={() => setMode("signup")}>
                  Create account
                </button>
                <button className={`btn small ${mode === "signin" ? "primary" : "secondary"}`} type="button" onClick={() => setMode("signin")}>
                  Sign in
                </button>
              </div>
              <div className="offer-auth">
                <AuthForm mode={mode} onDone={() => undefined} submitLabel={mode === "signup" ? "Create account and continue" : "Sign in and continue"} />
              </div>
            </>
          ) : (
            <>
              <p>
                Signed in as {user.email}.
              </p>
              <button className="btn primary full" type="button" disabled={busy} onClick={() => void checkout()}>
                {busy ? "Starting checkout…" : config.demoCheckout ? "Continue to demo checkout" : `Continue to checkout — $${COURSE.priceUsd}`}
              </button>
              {config.demoCheckout ? (
                <p className="fine">
                  Stripe is not configured on this server yet. The next screen is a Demo Checkout / Test Unlock. No card is charged.
                </p>
              ) : null}
              <ErrorNote error={error} />
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

export function DemoCheckout() {
  const { user, config, demoUnlock } = useCourse();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useTitle("Demo Checkout");

  if (!user) return <Navigate to="/unlock" replace />;
  if (hasFullAccess(user)) return <Navigate to="/dashboard" replace />;

  return (
    <div className="page narrow">
      <p className="kicker">Demo Checkout</p>
      <h1>Test Unlock</h1>
      <div className="banner warn">
        Stripe is not configured, so this demo checkout does not charge a card. It unlocks the full bootcamp so you can
        test every workshop and the certificate.
      </div>
      {!config.demoCheckout ? (
        <p>Demo checkout is off because Stripe is configured. Use the unlock page to pay.</p>
      ) : (
        <div className="panel">
          <HolidayPrice />
          <p>
            <strong>Harborline AI Bootcamp — lifetime access</strong>
          </p>
          <p className="muted">
            All 6 modules, 30 lessons, 6 workshops, the 90-day playbook, and a verifiable certificate. One payment of ${COURSE.priceUsd}.
          </p>
          <p>
            <span className="badge gold">Not charged</span>
          </p>
          <ErrorNote error={error} />
          <button
            className="btn primary"
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await demoUnlock();
                navigate("/dashboard");
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : "Could not unlock the course.");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Unlocking…" : "Complete test unlock"}
          </button>
        </div>
      )}
      <p>
        <Link to="/unlock">Back to the offer</Link>
      </p>
    </div>
  );
}

export function CheckoutSuccess() {
  const { refresh } = useCourse();
  const [params] = useSearchParams();
  const [message, setMessage] = useState("Confirming your payment…");
  const [ok, setOk] = useState(false);
  useTitle("Payment received");
  const sessionId = params.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      setMessage("This page confirms a Stripe payment. If you used demo checkout, your dashboard already has access.");
      return;
    }
    api
      .confirmCheckout(sessionId)
      .then(async () => {
        await refresh();
        setOk(true);
        setMessage("Payment received. The full bootcamp is open.");
      })
      .catch((caught: unknown) => {
        setMessage(caught instanceof Error ? caught.message : "Could not confirm the payment yet.");
      });
  }, [refresh, sessionId]);

  return (
    <div className="page narrow">
      <p className="kicker">Checkout</p>
      <h1>{ok ? "You’re in." : "Checkout"}</h1>
      <p>{message}</p>
      <Link className="btn primary" to="/dashboard">
        Go to your dashboard
      </Link>
    </div>
  );
}
