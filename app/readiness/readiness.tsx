"use client";
import { useState } from "react";
import { EvidenceFrame } from "../../features/evidence/frame";

type Probe = { status: string; storage: boolean; checkedAt: string; storageMs: number; elapsedMs: number; requestId: string };
export default function Readiness() {
  const [probe,setProbe] = useState<Probe|null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  async function check() {
    setBusy(true);setError("");
    try {
      const started = performance.now();
      const r = await fetch("/api/readiness", {cache:"no-store"});
      const data = await r.json() as Omit<Probe,"elapsedMs"|"requestId">;
      setProbe({...data, elapsedMs: Math.round(performance.now()-started), requestId: r.headers.get("X-Request-Id") || "Unavailable"});
    } catch { setError("The readiness probe could not reach the service."); }
    finally { setBusy(false); }
  }
  return <EvidenceFrame kicker="ENGINEERING / PRODUCTION READINESS" title="Make operations" accent="inspectable."
    description="A live readiness probe, identity based quality workspace, traceable API responses and a practical operational runbook. All records are fictional and independent.">
    <section className="lab-panel">
      <h2>Live read only readiness probe.</h2>
      <p>Request current database connectivity and measure the response time. This is an on demand health sample, not a historical uptime guarantee or an SLA.</p>
      <button type="button" className="lab-btn" onClick={check} disabled={busy}>{busy?"Checking…":"Run readiness check"}</button>
      {error && <p role="alert">{error}</p>}
      {probe && <div role="status">
        <div className="evidence-stats">
          <div className="lime"><small>Service</small><strong>{probe.status}</strong></div>
          <div className="sky"><small>Database</small><strong>{probe.storage?"Connected":"Unavailable"}</strong></div>
          <div className="lavender"><small>Storage probe</small><strong>{probe.storageMs} ms</strong></div>
          <div className="pink"><small>Browser request</small><strong>{probe.elapsedMs} ms</strong></div>
        </div>
        <p>Checked {probe.checkedAt}. Correlation ID <code className="probe-id">{probe.requestId}</code>.</p>
      </div>}
      <p>API request logs contain only a correlation ID, route family, HTTP method, status and duration. They do not include identity, question text, cookies or record content.</p>
    </section>
    <section className="lab-panel">
      <h2>Authentication and ownership.</h2>
      <p>Visitors can continue to use the public guest workspace. The optional signed in version uses the platform verified identity, a separate server assigned reviewer role, private records, revision checks and a 24 hour data expiry. No external cloud resources or employer systems are connected.</p>
      <div className="review-buttons"><a className="lab-btn" href="/quality/verified">Open verified workspace</a><a className="lab-btn" href="/quality">Try guest workspace</a></div>
    </section>
    <section className="lab-panel">
      <h2>Recovery and release readiness.</h2>
      <div className="table-wrap"><table><thead><tr><th>Signal</th><th>Operator decision</th></tr></thead><tbody>
      <tr><td>Database unavailable</td><td>Return degraded status; retain records and retry after checking provider availability.</td></tr>
      <tr><td>Stale revision</td><td>Reload and reconcile; never silently overwrite another decision.</td></tr>
      <tr><td>Missing identity</td><td>Do not open private records; offer optional sign in.</td></tr>
      <tr><td>Unsupported AI answer</td><td>Withhold generated output and show cited evidence or clarify.</td></tr>
      </tbody></table></div>
      <div className="lab-links">
        <a href="https://github.com/ayushrhslm-oss/engineering-demo-lab/blob/main/docs/readiness-runbook.md">Read the operational runbook</a>
        <a href="https://github.com/ayushrhslm-oss/engineering-demo-lab/actions">Inspect automated verification</a>
        <a href="/assistant">Explore AI monitoring</a>
      </div>
    </section>
  </EvidenceFrame>;
}
