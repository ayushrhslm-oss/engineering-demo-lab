"use client";
import { useState } from "react";
import data from "../../features/evidence/analytics.json";
import { EvidenceFrame } from "../../features/evidence/frame";
type Group = (typeof data.groups)[number];
const aggregate = (groups: Group[]) =>
  groups.reduce(
    (a, g) => ({
      total: a.total + g.total,
      resolved: a.resolved + g.resolved,
      open: a.open + g.open,
      days: a.days + g.resolution_days,
      breached: a.breached + g.breached,
      cost: a.cost + g.cost_units,
    }),
    { total: 0, resolved: 0, open: 0, days: 0, breached: 0, cost: 0 },
  );
const fmt = (num: number) =>
  num.toLocaleString("en-US", { maximumFractionDigits: 1 });
export default function Analytics() {
  const [region, setRegion] = useState("All"),
    [service, setService] = useState("All");
  const groups = data.groups.filter(
    (g) =>
      (region === "All" || g.region === region) &&
      (service === "All" || g.service === service),
  );
  const totals = aggregate(groups),
    trend = data.months.map((month) => ({
      month,
      ...aggregate(groups.filter((g) => g.month === month)),
    }));
  const max = Math.max(1, ...trend.map((g) => g.total));
  const target = totals.resolved
    ? (100 * (totals.resolved - totals.breached)) / totals.resolved
    : null;
  return (
    <EvidenceFrame
      kicker="04 / DATA ENGINEERING & ANALYTICS"
      title="From data to"
      accent="decisions."
      description="Explore a fictional operations reporting mart and trace every metric back to validation and SQL aggregation."
    >
      <div className="lab-note">
        <strong>Independent synthetic dataset.</strong> No employer records,
        actual service targets or financial outcomes. Every score and cost unit
        below is generated and reproducible.
      </div>
      <section className="lab-panel evidence-panel">
        <div className="lab-kicker">REPORT FILTERS</div>
        <div className="filters">
          <label>
            Region
            <select value={region} onChange={(e) => setRegion(e.target.value)}>
              <option>All</option>
              {data.regions.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label>
            Service
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
            >
              <option>All</option>
              {data.services.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <button
            className="example"
            onClick={() => {
              setRegion("All");
              setService("All");
            }}
          >
            Reset filters
          </button>
        </div>
        <div className="evidence-stats">
          <div className="sky">
            <small>Requests</small>
            <strong>{fmt(totals.total)}</strong>
          </div>
          <div className="lime">
            <small>Resolved</small>
            <strong>{fmt(totals.resolved)}</strong>
          </div>
          <div className="lavender">
            <small>Average resolution</small>
            <strong>
              {totals.resolved ? fmt(totals.days / totals.resolved) : "—"} days
            </strong>
          </div>
          <div className="pink">
            <small>Within fictional target</small>
            <strong>{target === null ? "—" : fmt(target) + "%"}</strong>
          </div>
        </div>
        <div className="evidence-split">
          <div>
            <h2>Monthly demand.</h2>
            <p>
              Opened requests by month. Resolved and open volumes reconcile to
              the total.
            </p>
            <div
              className="bar-chart"
              role="img"
              aria-label="Monthly request volumes"
            >
              <div className="bar-legend">
                <span>■ Resolved</span>
                <span>■ Open</span>
              </div>
              {trend.map((g) => (
                <div key={g.month} className="bar-row">
                  <span>{g.month}</span>
                  <div className="bar-track">
                    <div
                      className="bar-resolved"
                      style={{ width: (g.resolved / max) * 100 + "%" }}
                    />
                    <div
                      className="bar-open"
                      style={{ width: (g.open / max) * 100 + "%" }}
                    />
                  </div>
                  <strong>{g.total}</strong>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2>Operational view.</h2>
            <div className="metric-lines">
              <p>
                <strong>{totals.open}</strong> open requests
              </p>
              <p>
                <strong>{totals.breached}</strong> resolved outside the
                fictional target
              </p>
              <p>
                <strong>{fmt(totals.cost)}</strong> fictional cost units
              </p>
              <p>
                Target: resolved within {data.sla_days} calendar days. Open
                requests are excluded from timing metrics.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="lab-panel evidence-panel">
        <div className="lab-kicker">INGESTION AND DATA QUALITY</div>
        <h2>Trust the numbers.</h2>
        <div className="evidence-stats">
          <div className="sky">
            <small>Raw rows</small>
            <strong>{data.quality.raw}</strong>
          </div>
          <div className="lime">
            <small>Accepted</small>
            <strong>{data.quality.accepted}</strong>
          </div>
          <div className="pink">
            <small>Quarantined</small>
            <strong>{data.quality.rejected}</strong>
          </div>
          <div className="lavender">
            <small>Reconciliation</small>
            <strong>{data.quality.reconciliation ? "Pass" : "Fail"}</strong>
          </div>
        </div>
        <div className="flow-strip">
          <span>Generate</span>
          <b>→</b>
          <span>Validate</span>
          <b>→</b>
          <span>SQL fact table</span>
          <b>→</b>
          <span>Reporting mart</span>
        </div>
        <h3>Rejection ledger</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fictional record</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {data.rejects.map((r, i) => (
                <tr key={i}>
                  <td>{r.record}</td>
                  <td>{r.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Python creates the dataset and validation ledger. SQLite groups
          accepted records by month, service and region. The interface
          aggregates additive fields before deriving ratios.
        </p>
        <div className="lab-links">
          <a href="https://github.com/ayushrhslm-oss/analytics-intelligence-workspace">
            Python and SQL source · tests
          </a>
          <a href="https://ayushahirahsalem.framer.website/operational-financial-analytics">
            Professional analytics case
          </a>
        </div>
      </section>
    </EvidenceFrame>
  );
}
