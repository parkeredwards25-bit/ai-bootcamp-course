import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { COURSE, hasFullAccess, type PublicCertificate } from "@shared/course.ts";
import { formatDate } from "@shared/format.ts";
import { compilePlaybook, playbookMarkdown } from "@shared/workshops.ts";
import { ApiError, api, downloadPdf } from "../api.ts";
import { useCourse } from "../context.tsx";
import { CopyButton, ErrorNote, usePrintMode, useTitle } from "../ui.tsx";

export function CertificateSheet({ certificate }: { certificate: PublicCertificate }) {
  const { config } = useCourse();
  const origin = (config.publicUrl || window.location.origin).replace(/\/$/, "");
  const verifyUrl = `${origin}/verify/${certificate.id}`;
  return (
    <article className="certificate-sheet">
      <p className="kicker">Harborline</p>
      <p className="serif" style={{ fontSize: "1.4rem", margin: 0 }}>
        Certificate of Completion
      </p>
      <p>This certifies that</p>
      <h1>{certificate.fullName}</h1>
      <p>
        has completed the <strong>{certificate.courseTitle}</strong>, including six practical modules, the hands-on
        workshops, and the final implementation playbook.
      </p>
      <dl className="certificate-meta">
        <div>
          <dt>Completed</dt>
          <dd>{formatDate(certificate.issuedAt)}</dd>
        </div>
        <div>
          <dt>Certificate ID</dt>
          <dd>{certificate.id}</dd>
        </div>
      </dl>
      <p className="fine">Verify this certificate at {verifyUrl}</p>
    </article>
  );
}

export function CapstonePage() {
  const { user, progress, setCertificate, replaceProgress } = useCourse();
  const [preface, setPreface] = useState(progress.capstone?.preface ?? "");
  const [name, setName] = useState(progress.capstone?.confirmedName || user?.fullName || "");
  const [reviewed, setReviewed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useTitle("Capstone");
  usePrintMode("playbook");

  if (!user) {
    return (
      <div className="page narrow">
        <h1>Sign in to open the capstone</h1>
        <Link className="btn primary" to="/signup">
          Create an account
        </Link>
      </div>
    );
  }
  if (!hasFullAccess(user)) {
    return (
      <div className="page narrow">
        <h1>The capstone is part of the full course</h1>
        <Link className="btn primary" to="/unlock?module=capstone">
          Unlock full course
        </Link>
      </div>
    );
  }

  const playbook = compilePlaybook({ ownerName: name || user.fullName, progress, preface });

  return (
    <div className="page">
      <p className="kicker no-print">Capstone</p>
      <h1>{playbook.businessName}</h1>
      <p className="lede">Your complete business AI implementation playbook, assembled from the workshops you submitted.</p>
      {!playbook.ready ? (
        <div className="banner warn no-print">
          <strong>A few pieces are still open.</strong>
          <ul className="gap-list">
            {playbook.gaps.slice(0, 12).map((gap) => (
              <li key={gap.id}>
                <Link to={gap.href}>{gap.label}</Link>
              </li>
            ))}
          </ul>
          {playbook.gaps.length > 12 ? <p>And {playbook.gaps.length - 12} more.</p> : null}
        </div>
      ) : (
        <div className="banner ok no-print">All six modules are complete. Review the playbook, then submit it to issue your certificate.</div>
      )}
      <article className="panel playbook">
        {playbook.sections.map((section) => (
          <section key={section.id}>
            <p className="kicker">{section.kicker}</p>
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.bullets.length ? (
              <ul>
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
            {section.blocks.map((block) => (
              <div key={block.label}>
                <h3>{block.label}</h3>
                <pre className="prompt">{block.text}</pre>
              </div>
            ))}
          </section>
        ))}
      </article>
      <form
        className="panel no-print"
        style={{ marginTop: "1rem" }}
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          try {
            const result = await api.submitCapstone({ preface, confirmedName: name, reviewed });
            replaceProgress(result.progress);
            setCertificate(result.certificate);
            window.location.assign("/certificate");
          } catch (caught) {
            setError(caught instanceof ApiError ? caught.message : "Could not submit the playbook.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="field">
          <span className="field-label">Owner’s note</span>
          <span className="field-hint">Optional. It prints at the top of the playbook.</span>
          <textarea value={preface} onChange={(event) => setPreface(event.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Full name on the certificate</span>
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label className="choice">
          <input type="checkbox" checked={reviewed} onChange={(event) => setReviewed(event.target.checked)} />
          I have reviewed this playbook and it matches how we will actually work.
        </label>
        <ErrorNote error={error} />
        <div className="inline">
          <button className="btn primary" type="submit" disabled={busy || !playbook.ready || !reviewed}>
            {busy ? "Issuing certificate…" : "Submit playbook and issue certificate"}
          </button>
          <button
            className="btn secondary"
            type="button"
            onClick={() => downloadText(`${playbook.businessName}-ai-playbook.md`, playbookMarkdown(playbook))}
          >
            Download playbook
          </button>
          <button className="btn quiet" type="button" onClick={() => window.print()}>
            Print playbook
          </button>
        </div>
      </form>
    </div>
  );
}

export function CertificatePage() {
  const { certificate, config } = useCourse();
  useTitle("Certificate");
  usePrintMode("certificate");
  if (!certificate) {
    return (
      <div className="page narrow">
        <h1>Your certificate is not issued yet</h1>
        <p>Finish all six modules and submit the capstone. The certificate is created automatically.</p>
        <Link className="btn primary" to="/capstone">
          Open the capstone
        </Link>
      </div>
    );
  }
  const verifyUrl = `${(config.publicUrl || window.location.origin).replace(/\/$/, "")}/verify/${certificate.id}`;
  return (
    <div className="page">
      <div className="page-actions no-print inline" style={{ marginBottom: "1rem" }}>
        <button className="btn primary" type="button" onClick={() => window.print()}>
          Print
        </button>
        <button className="btn secondary" type="button" onClick={() => void downloadPdf("/api/certificate/pdf", `Harborline-${certificate.id}.pdf`)}>
          Download PDF
        </button>
        <CopyButton text={verifyUrl} label="Copy verification link" />
      </div>
      <CertificateSheet certificate={certificate} />
    </div>
  );
}

export function VerifyPage() {
  const { certificateId = "" } = useParams();
  const [certificate, setCertificate] = useState<PublicCertificate | null>(null);
  const [error, setError] = useState<string | null>(null);
  useTitle("Verify certificate");
  usePrintMode("certificate");

  useEffect(() => {
    api
      .verify(certificateId)
      .then((result) => setCertificate(result.certificate))
      .catch(() => setError("We couldn’t find a certificate with that ID. Check the characters and try again."));
  }, [certificateId]);

  return (
    <div className="page">
      <p className="kicker no-print">Public verification</p>
      <h1 className="no-print" style={{ fontSize: "2.2rem" }}>
        {certificate ? "This certificate is authentic." : "Certificate lookup"}
      </h1>
      {error ? <div className="banner warn">{error}</div> : null}
      {!certificate && !error ? <p className="loading">Checking {certificateId}…</p> : null}
      {certificate ? (
        <>
          <p className="no-print">
            Harborline issued this certificate to the student named below for completing the {COURSE.title}.
          </p>
          <div className="no-print inline" style={{ marginBottom: "1rem" }}>
            <button className="btn secondary" type="button" onClick={() => window.print()}>
              Print
            </button>
            <button
              className="btn secondary"
              type="button"
              onClick={() => void downloadPdf(`/api/verify/${certificate.id}/pdf`, `Harborline-${certificate.id}.pdf`)}
            >
              Download PDF
            </button>
          </div>
          <CertificateSheet certificate={certificate} />
        </>
      ) : null}
    </div>
  );
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
