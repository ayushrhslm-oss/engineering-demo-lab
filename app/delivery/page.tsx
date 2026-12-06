import { EvidenceFrame } from "../../features/evidence/frame";
const priorities = [
  {
    item: "Traceable required evidence",
    value: 5,
    effort: 2,
    risk: "High",
    decision: "Build first",
  },
  {
    item: "Server enforced release gate",
    value: 5,
    effort: 3,
    risk: "High",
    decision: "Build first",
  },
  {
    item: "Decision and comment history",
    value: 4,
    effort: 2,
    risk: "Medium",
    decision: "Build first",
  },
  {
    item: "CSV evidence handover",
    value: 4,
    effort: 2,
    risk: "Medium",
    decision: "Build next",
  },
  {
    item: "Visual customisation",
    value: 2,
    effort: 3,
    risk: "Low",
    decision: "Defer",
  },
  {
    item: "Real external integrations",
    value: 4,
    effort: 5,
    risk: "High",
    decision: "Out of scope",
  },
];
const stages = [
  [
    "Discover",
    "Validate the review problem and affected roles.",
    "Problem brief · success criteria",
  ],
  [
    "Define",
    "Agree requirements, traceable checks and a decision contract.",
    "Priorities · acceptance criteria",
  ],
  [
    "Build",
    "Implement the typed API and visible workflow states.",
    "Source · architecture · change history",
  ],
  [
    "Validate",
    "Exercise failure states, approval rules and session separation.",
    "Automated checks · smoke test",
  ],
  [
    "Enable",
    "Document reset, export, limitations and next decisions.",
    "Handover · operating notes",
  ],
];
export const metadata = { title: "Delivery evidence | Aiu Lab" };
export default function Delivery() {
  return (
    <EvidenceFrame
      kicker="06 / PRODUCT OWNERSHIP & DELIVERY"
      title="From intent to"
      accent="evidence."
      description="A transparent product decision pack for the independent quality workspace. It demonstrates how scope, prioritisation, readiness and handover connect."
    >
      <div className="lab-note">
        <strong>Independent delivery scenario.</strong> The decision records
        below describe the fictional portfolio demo and are not employer
        backlogs or performance claims.
      </div>
      <section className="lab-panel evidence-panel">
        <div className="lab-kicker">PRODUCT CHARTER</div>
        <h2>Make release evidence actionable.</h2>
        <div className="evidence-split">
          <div>
            <h3>Problem</h3>
            <p>
              Required evidence is scattered across specifications and
              implementation observations. A reviewer needs a single traceable
              decision record.
            </p>
            <h3>Outcome</h3>
            <p>
              Every required check has a result and observation. Approval is
              blocked until requirements pass; decisions can be exported.
            </p>
          </div>
          <div>
            <h3>Scope</h3>
            <p>
              Fictional review queue, roles, evidence, decision rules and CSV.
              No production identity or employer integrations.
            </p>
            <h3>Success criteria</h3>
            <p>
              Review, rejection, correction, approval, evidence export and
              independent session reset are verifiable.
            </p>
          </div>
        </div>
        <h3>Prioritisation matrix · illustrative value and effort (1 to 5)</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Capability</th>
                <th>Value</th>
                <th>Effort</th>
                <th>Risk</th>
                <th>Decision</th>
              </tr>
            </thead>
            <tbody>
              {priorities.map((p) => (
                <tr key={p.item}>
                  <td>{p.item}</td>
                  <td>{p.value}</td>
                  <td>{p.effort}</td>
                  <td>{p.risk}</td>
                  <td>{p.decision}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          High risk release controls take precedence over optional presentation
          work. Ratings are example product judgement, not measured employer
          impact.
        </p>
      </section>
      <section className="lab-panel evidence-panel">
        <h2>Roadmap & dependencies.</h2>
        <div className="delivery-stages">
          {stages.map(([name, detail, proof], i) => (
            <article className="decision-record" key={name}>
              <span>
                {String(i + 1).padStart(2, "0")} / {name}
              </span>
              <h3>{detail}</h3>
              <p>{proof}</p>
            </article>
          ))}
        </div>
        <h3>Risk and dependency register</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Risk / dependency</th>
                <th>Response</th>
                <th>Owner role</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Incomplete required evidence</td>
                <td>Block approval and request correction</td>
                <td>Reviewer</td>
              </tr>
              <tr>
                <td>Concurrent state changes</td>
                <td>Reject stale revision; reload and review</td>
                <td>Engineering</td>
              </tr>
              <tr>
                <td>Visitor data separation</td>
                <td>Isolated server session and reset</td>
                <td>Engineering</td>
              </tr>
              <tr>
                <td>Unapproved external data</td>
                <td>Keep integration out of demo scope</td>
                <td>Product owner</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section className="lab-panel evidence-panel">
        <h2>Release and handover.</h2>
        <div className="evidence-split">
          <div>
            <h3>Release readiness checklist</h3>
            <ul>
              <li>Required evidence gates tested.</li>
              <li>Approved records locked.</li>
              <li>CSV export reviewed.</li>
              <li>Isolated session and reset exercised.</li>
              <li>Known limits disclosed.</li>
            </ul>
          </div>
          <div>
            <h3>Handover checklist</h3>
            <ul>
              <li>Run the local environment and CI checks.</li>
              <li>Explain role simulation to reviewers.</li>
              <li>Show correction, approval and export.</li>
              <li>Document integration, identity and operational gaps.</li>
              <li>Collect feedback before expanding scope.</li>
            </ul>
          </div>
        </div>
        <div className="lab-links">
          <a href="/quality">Try the live review workspace</a>
          <a href="https://github.com/ayushrhslm-oss/quality-control-workspace">
            Inspect engineering evidence
          </a>
          <a href="https://github.com/ayushrhslm-oss/engineering-demo-lab/blob/main/docs/delivery-plan.md">
            Downloadable decision pack
          </a>
          <a href="https://ayushahirahsalem.framer.website/deliver-together">
            Professional delivery approach
          </a>
        </div>
      </section>
    </EvidenceFrame>
  );
}
