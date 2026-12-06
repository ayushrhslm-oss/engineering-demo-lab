"use client";
import { useState } from "react";
import data from "../../features/evidence/experiment.json";
import { EvidenceFrame } from "../../features/evidence/frame";
const colours = ["#394bdc", "#ce3868", "#237c59", "#8b50bc"];
export default function Research() {
  const [condition, setCondition] = useState(1),
    [feature, setFeature] = useState(0),
    [method, setMethod] = useState<"pdp" | "ale">("pdp");
  const c = data.conditions[condition],
    f = c.features[feature],
    values = f.curves.flatMap((x) => x[method]),
    lo = Math.min(0, ...values),
    hi = Math.max(0, ...values),
    span = Math.max(hi - lo, 0.01),
    y = (v: number) => 200 - ((v - lo) / span) * 160,
    x = (i: number) => 55 + (i / (f.grid.length - 1)) * 425;
  const gap = f.mean_pairwise_disagreement[method];
  return (
    <EvidenceFrame
      kicker="05 / REPRODUCIBLE EXPLAINABLE AI"
      title="When models"
      accent="disagree."
      description="Compare centred partial dependence and accumulated local effects across similarly performing models in a controlled fictional energy demand experiment."
    >
      <div className="lab-note">
        <strong>Independent research demonstration.</strong> This is generated
        data, not my doctoral results. Models are selected by validation error;
        the test population remains separate.
      </div>
      <section className="lab-panel evidence-panel">
        <div className="filters">
          <label>
            Predictor relationship
            <select
              value={condition}
              onChange={(e) => setCondition(Number(e.target.value))}
            >
              {data.conditions.map((v, i) => (
                <option key={i} value={i}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Feature
            <select
              value={feature}
              onChange={(e) => setFeature(Number(e.target.value))}
            >
              {c.features.map((v, i) => (
                <option key={i} value={i}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Explanation
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as "pdp" | "ale")}
            >
              <option value="pdp">Partial dependence (PDP)</option>
              <option value="ale">Accumulated local effects (ALE)</option>
            </select>
          </label>
        </div>
        <div className="evidence-stats">
          <div className="sky">
            <small>Observed correlation</small>
            <strong>{c.observed_correlation.toFixed(2)}</strong>
          </div>
          <div className="lime">
            <small>Near optimal models</small>
            <strong>
              {c.selected_count} / {c.models.length}
            </strong>
          </div>
          <div className="lavender">
            <small>Test reference rows</small>
            <strong>{data.split.test}</strong>
          </div>
          <div className="pink">
            <small>Mean pairwise gap</small>
            <strong>{gap === null ? "Undefined" : gap.toFixed(2)}</strong>
          </div>
        </div>
        <h2>
          {f.name}: centred {method.toUpperCase()} profiles.
        </h2>
        <p>
          Curves show each selected model's estimated feature effect. The gap is
          the mean pairwise absolute difference in fictional demand units.
        </p>
        <svg
          className="effect-plot"
          viewBox="0 0 520 250"
          role="img"
          aria-label={`${f.name} ${method} line chart for ${c.name}`}
        >
          <rect width="520" height="250" rx="12" fill="#fffdf8" />
          <line
            x1="55"
            y1={y(0)}
            x2="480"
            y2={y(0)}
            stroke="#81818a"
            strokeDasharray="4 4"
          />
          <line x1="55" y1="200" x2="480" y2="200" stroke="#181825" />
          <line x1="55" y1="40" x2="55" y2="200" stroke="#181825" />
          <text x="45" y="42" fontSize="11" textAnchor="end">
            {hi.toFixed(1)}
          </text>
          <text x="45" y="203" fontSize="11" textAnchor="end">
            {lo.toFixed(1)}
          </text>
          {f.grid.map((v, i) => (
            <text key={i} x={x(i)} y="220" fontSize="10" textAnchor="middle">
              {v.toFixed(1)}
            </text>
          ))}
          {f.curves.map((v, i) => (
            <g key={v.model}>
              <polyline
                points={v[method].map((n, j) => `${x(j)},${y(n)}`).join(" ")}
                stroke={colours[i]}
                strokeWidth="3"
                fill="none"
              />
              {v[method].map((n, j) => (
                <circle key={j} cx={x(j)} cy={y(n)} r="3.5" fill={colours[i]} />
              ))}
            </g>
          ))}
          <text x="267" y="240" textAnchor="middle" fontSize="12">
            {f.name} · standardised units
          </text>
        </svg>
        <div className="curve-legend">
          {f.curves.map((v, i) => (
            <span key={v.model}>
              <i style={{ background: colours[i] }} />
              {v.model}
            </span>
          ))}
        </div>
        <h3>Model selection</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Validation RMSE</th>
                <th>Test RMSE</th>
                <th>Included</th>
              </tr>
            </thead>
            <tbody>
              {c.models.map((m) => (
                <tr key={m.name}>
                  <td>{m.name}</td>
                  <td>{m.validation_rmse.toFixed(3)}</td>
                  <td>{m.test_rmse.toFixed(3)}</td>
                  <td>{m.selected ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="lab-panel evidence-panel">
        <h2>Method and limits.</h2>
        <div className="flow-strip">
          <span>Generate 720 rows</span>
          <b>→</b>
          <span>Train {data.split.train}</span>
          <b>→</b>
          <span>Validate {data.split.validation}</span>
          <b>→</b>
          <span>Explain {data.split.test}</span>
        </div>
        <p>
          Four NumPy regression candidates are selected within{" "}
          {data.tolerance * 100}% of best validation RMSE. PDP and ALE use eight
          empirical quantile intervals of the same test population; both are
          weighted centred. One fixed split and a small family do not establish
          causality or a doctoral finding.
        </p>
        <div className="lab-links">
          <a href="https://github.com/ayushrhslm-oss/explainable-ai-research-notebook">
            Reproduce the experiment · notebook
          </a>
          <a href="https://ayushahirahsalem.framer.website/research">
            My research capability
          </a>
        </div>
      </section>
    </EvidenceFrame>
  );
}
