import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { hasFullAccess } from "@shared/course.ts";
import { formatDate } from "@shared/format.ts";
import { ApiError } from "../api.ts";
import { useCourse } from "../context.tsx";
import { ErrorNote, useTitle } from "../ui.tsx";

export function AuthForm({
  mode,
  onDone,
  submitLabel,
}: {
  mode: "signin" | "signup";
  onDone?: () => void;
  submitLabel?: string;
}) {
  const { signup, login } = useCourse();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        try {
          if (mode === "signup") await signup({ fullName, email, password });
          else await login({ email, password });
          if (onDone) onDone();
          else navigate("/dashboard");
        } catch (caught) {
          setError(caught instanceof ApiError ? caught.message : "Could not sign you in.");
        } finally {
          setBusy(false);
        }
      }}
    >
      {mode === "signup" ? (
        <label className="field">
          <span className="field-label">Full name</span>
          <span className="field-hint">This is the name that can appear on your certificate.</span>
          <input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" required />
        </label>
      ) : null}
      <label className="field">
        <span className="field-label">Email</span>
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
      </label>
      <label className="field">
        <span className="field-label">Password</span>
        <span className="field-hint">At least 8 characters.</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          minLength={8}
          required
        />
      </label>
      <ErrorNote error={error} />
      <button className="btn primary full" type="submit" disabled={busy}>
        {busy ? "Working…" : submitLabel || (mode === "signup" ? "Create account" : "Sign in")}
      </button>
    </form>
  );
}

export function AuthPage({ mode }: { mode: "signin" | "signup" }) {
  useTitle(mode === "signup" ? "Create account" : "Sign in");
  return (
    <div className="page">
      <div className="auth-card">
        <p className="kicker">{mode === "signup" ? "Save your work" : "Welcome back"}</p>
        <h1>{mode === "signup" ? "Create your account" : "Sign in"}</h1>
        <p className="muted">
          {mode === "signup"
            ? "Module 1 stays free. An account keeps your lessons, workshop, and checkpoint when you switch devices."
            : "Pick up the bootcamp on this device."}
        </p>
        <AuthForm mode={mode} />
        <p className="fine">
          {mode === "signup" ? (
            <>
              Already have an account? <Link to="/signin">Sign in</Link>
            </>
          ) : (
            <>
              New here? <Link to="/signup">Create an account</Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export function AccountPage() {
  const { user, certificate, updateName, logout } = useCourse();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useTitle("Account");

  if (!user) {
    return (
      <div className="page narrow">
        <h1>Your account</h1>
        <p>Sign in to see purchase status and your certificate.</p>
        <Link className="btn primary" to="/signin">
          Sign in
        </Link>
      </div>
    );
  }

  const access = hasFullAccess(user) ? (user.purchaseStatus === "demo" ? "Full access — demo unlock" : "Full access — purchased") : "Module 1 only";

  return (
    <div className="page narrow">
      <p className="kicker">Account</p>
      <h1>{user.fullName}</h1>
      <p className="muted">{user.email}</p>
      <p>
        <span className={hasFullAccess(user) ? "badge ok" : "badge"}>{access}</span>
      </p>
      {user.purchasedAt ? <p className="fine">Access started {formatDate(user.purchasedAt)}.</p> : null}
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setError(null);
          try {
            await updateName(fullName);
            setMessage("Name saved. A certificate that was already issued keeps the name it was printed with.");
          } catch (caught) {
            setMessage(null);
            setError(caught instanceof Error ? caught.message : "Could not save your name.");
          }
        }}
      >
        <label className="field">
          <span className="field-label">Name on your account</span>
          <input value={fullName} onChange={(event) => setFullName(event.target.value)} />
        </label>
        <ErrorNote error={error} />
        {message ? <div className="banner ok">{message}</div> : null}
        <div className="inline">
          <button className="btn secondary" type="submit">
            Save name
          </button>
          {certificate ? (
            <Link className="btn primary" to="/certificate">
              View certificate
            </Link>
          ) : null}
          <button
            className="btn quiet"
            type="button"
            onClick={async () => {
              await logout();
              navigate("/");
            }}
          >
            Sign out
          </button>
        </div>
      </form>
    </div>
  );
}
