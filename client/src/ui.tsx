import { useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import type { Block } from "@shared/blocks.ts";
import { COURSE, hasFullAccess } from "@shared/course.ts";
import { continueLabel, nextStep } from "@shared/progress.ts";
import { useCourse } from "./context.tsx";

export function HolidayBanner() {
  return (
    <div className="holiday-banner">
      <span className="holiday-badge">Holiday Special</span>
      <p>
        <s>${COURSE.compareAtUsd}</s>
        <strong>${COURSE.priceUsd}</strong>
        <span className="save-pill">
          Save ${COURSE.savingsUsd} · {COURSE.savingsPercent}% off
        </span>
        <span>One payment for lifetime access. Module 1 stays free.</span>
      </p>
    </div>
  );
}

export function HolidayPrice() {
  return (
    <div className="price-lockup">
      <span className="holiday-badge">Holiday Special</span>
      <div className="price-row">
        <s className="price-was">${COURSE.compareAtUsd}</s>
        <p className="amount">${COURSE.priceUsd}</p>
      </div>
      <p className="save-pill">
        Save ${COURSE.savingsUsd} · {COURSE.savingsPercent}% off
      </p>
    </div>
  );
}

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title === COURSE.title ? title : `${title} · Harborline`;
  }, [title]);
}

export function usePrintMode(mode: "certificate" | "playbook" | null) {
  useEffect(() => {
    if (!mode) return;
    document.body.dataset.print = mode;
    return () => {
      delete document.body.dataset.print;
    };
  }, [mode]);
}

/** Reset the window and any scrolled course pane so the next part opens at the top. */
export function scrollCourseToTop() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  const main = document.getElementById("main");
  const nodes: Array<Element | null> = [document.scrollingElement, root, document.body, main];
  let parent = main?.parentElement ?? null;
  while (parent) {
    nodes.push(parent);
    parent = parent.parentElement;
  }
  for (const node of nodes) {
    if (node) node.scrollTop = 0;
  }
  if (main) {
    for (const node of main.querySelectorAll<HTMLElement>("*")) {
      if (node.scrollTop > 0) node.scrollTop = 0;
    }
  }
  root.style.scrollBehavior = previous;
}

export function Layout() {
  const { ready, user, progress, notice } = useCourse();
  const purchased = hasFullAccess(user);
  const step = nextStep(progress, purchased);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  useLayoutEffect(() => {
    scrollCourseToTop();
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header no-print">
        <div className="header-inner">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">
              H
            </span>
            Harborline
          </Link>
          <button className="btn secondary small nav-toggle" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            Menu
          </button>
          <nav className={open ? "nav-links open" : "nav-links"} aria-label="Primary">
            <NavLink to="/curriculum">Curriculum</NavLink>
            <NavLink to="/dashboard">Dashboard</NavLink>
            {user ? <NavLink to="/account">Account</NavLink> : <NavLink to="/signin">Sign in</NavLink>}
            <Link className="btn primary small" to={step.kind === "done" ? "/certificate" : step.href}>
              {step.kind === "done" ? "Certificate" : step.locked ? "Unlock full course" : "Continue"}
            </Link>
          </nav>
        </div>
      </header>
      <main id="main">
        {notice ? (
          <div className="page" style={{ paddingBottom: 0 }}>
            <div className="banner note">{notice}</div>
          </div>
        ) : null}
        {ready ? <Outlet /> : <div className="page loading">Opening your desk…</div>}
      </main>
      <footer className="site-footer no-print">
        <div className="footer-inner">
          <div>
            <strong>Harborline</strong>
            <p>Module 1 is free. Holiday Special: ${COURSE.priceUsd} once for the full bootcamp.</p>
          </div>
          <div>
            <Link to="/curriculum">Curriculum</Link>
            {" · "}
            <Link to={step.href}>{continueLabel(step)}</Link>
          </div>
        </div>
      </footer>
    </>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose">
      {blocks.map((block, index) => {
        if (block.type === "h2") return <h2 key={index}>{block.text}</h2>;
        if (block.type === "p") return <p key={index}>{block.text}</p>;
        if (block.type === "ul")
          return (
            <ul key={index}>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        if (block.type === "ol")
          return (
            <ol key={index}>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          );
        if (block.type === "callout")
          return (
            <aside key={index} className={`callout ${block.tone}`}>
              <strong>{block.title}</strong>
              {block.text}
            </aside>
          );
        return (
          <div className="table-wrap" key={index}>
            <table>
              {block.caption ? <caption>{block.caption}</caption> : null}
              <thead>
                <tr>
                  {block.headers.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row.join("|")}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="btn secondary small"
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
    >
      {copied ? "Copied" : label}
    </button>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {hint ? <span className="field-hint">{hint}</span> : null}
      {children}
    </label>
  );
}

export function ErrorNote({ error }: { error: string | null }) {
  if (!error) return null;
  return <div className="alert error">{error}</div>;
}

export function NotFound() {
  useTitle("Page not found");
  return (
    <div className="page narrow">
      <p className="kicker">404</p>
      <h1>That page is not in the bootcamp.</h1>
      <Link className="btn primary" to="/">
        Back to the start
      </Link>
    </div>
  );
}
