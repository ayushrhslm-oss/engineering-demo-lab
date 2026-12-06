const demos = [
  {
    n: "01",
    color: "sky",
    mark: "{ }",
    title: "Multi cloud self service portal",
    desc: "Request a fictional AWS or Azure service, approve it and simulate provisioning, failure and recovery. Follow the traceable activity history.",
    href: "/cloud",
    repo: "https://github.com/ayushrhslm-oss/multi-cloud-self-service-portal",
    story:
      "https://ayushahirahsalem.framer.website/multi-cloud-self-service-portal",
    skills: "Product definition · API design · Cloud workflows",
  },
  {
    n: "02",
    color: "lime",
    mark: "✓",
    title: "Quality control workspace",
    desc: "Compare requirements, design and implementation evidence, assess checks and make a governed release decision. Export the result as CSV.",
    href: "/quality",
    repo: "https://github.com/ayushrhslm-oss/quality-control-workspace",
    story: "https://ayushahirahsalem.framer.website/quality-control-workspace",
    skills: "Full stack · Traceability · Delivery governance",
  },
  {
    n: "03",
    color: "lavender",
    mark: "✳",
    title: "Grounded knowledge assistant",
    desc: "Ask a question, inspect source citations and see when an assistant should clarify or hand off to a human. Review the evaluation outcomes.",
    href: "/assistant",
    repo: "https://github.com/ayushrhslm-oss/engineering-demo-lab",
    skills: "Retrieval · Evaluation · Responsible AI",
  },
  {
    n: "04",
    color: "sky",
    mark: "∑",
    title: "Analytics intelligence workspace",
    desc: "Explore a reproducible Python and SQL reporting pipeline, filter generated operational results and inspect the data quality ledger.",
    href: "/analytics",
    repo: "https://github.com/ayushrhslm-oss/analytics-intelligence-workspace",
    story:
      "https://ayushahirahsalem.framer.website/operational-financial-analytics",
    skills: "Python · SQL · Data quality · Analytics",
  },
  {
    n: "05",
    color: "lavender",
    mark: "ƒ",
    title: "Explainable AI research notebook",
    desc: "Compare feature explanation curves across near optimal models on a controlled fictional energy demand dataset with a separate test split.",
    href: "/research-lab",
    repo: "https://github.com/ayushrhslm-oss/explainable-ai-research-notebook",
    story: "https://ayushahirahsalem.framer.website/research",
    skills: "NumPy · PDP · ALE · Reproducibility",
  },
  {
    n: "06",
    color: "lime",
    mark: "↗",
    title: "Product delivery evidence pack",
    desc: "Inspect a product charter, prioritisation decisions, dependencies, release readiness and handover for the independent quality workspace.",
    href: "/delivery",
    repo: "https://github.com/ayushrhslm-oss/engineering-demo-lab/blob/main/docs/delivery-plan.md",
    story: "https://ayushahirahsalem.framer.website/deliver-together",
    skills: "Product ownership · Delivery governance",
  },
];
export default function Home() {
  return (
    <div className="lab">
      <header className="lab-nav">
        <a href="/" className="lab-brand">
          <span>a.</span> Aiu Lab
        </a>
        <a href="https://ayushahirahsalem.framer.website/" className="lab-link">
          ← Portfolio
        </a>
      </header>
      <main className="lab-main">
        <div className="lab-kicker">ENGINEERED TO BE SUCCESSFUL ✳</div>
        <h1>
          Proof in <em>working software.</em>
        </h1>
        <p className="lab-lead">
          Six independent evidence pathways showing how I connect product
          thinking, software engineering, quality, analytics, research and
          responsible AI. Explore the workflows and the decisions behind each
          build.
        </p>
        <div className="lab-note">
          <strong>Built for public exploration.</strong> These are independent
          reconstructions with fictional information. No employer data, real
          cloud resources or enterprise credentials. Cloud and quality demo
          changes are isolated to your browser session for up to 24 hours.
        </div>
        <div className="demo-grid">
          {demos.map((d) => (
            <article className={"demo-card " + d.color} key={d.n}>
              <div className="lab-kicker">{d.n} / LIVE DEMONSTRATION</div>
              <div className="demo-mark" aria-hidden="true">
                {d.mark}
              </div>
              <h2>{d.title}</h2>
              <p>{d.desc}</p>
              <small>{d.skills}</small>
              <a className="lab-btn" href={d.href}>
                Try the demo ↗
              </a>
              <div className="lab-links">
                {d.repo && <a href={d.repo}>Source code ↗</a>}
                {d.story && <a href={d.story}>Case study ↗</a>}
              </div>
            </article>
          ))}
        </div>
        <section className="lab-panel lab-next">
          <div className="lab-kicker">THE CURIOUS BUILDER</div>
          <h2>Designed, built, validated.</h2>
          <p>
            I use independent builds to demonstrate technical delivery and
            experiment with AI assisted development. They complement my
            professional case studies without exposing proprietary
            implementation or claiming enterprise outcomes.
          </p>
          <p><strong>Engineering readiness:</strong> inspect live service health, identity based workspace access and the operational runbook, or compare the expanded AI evaluation in the assistant.</p>
          <div className="review-buttons">
          <a href="/readiness" className="lab-btn">Engineering readiness</a>
          <a href="/quality/verified" className="lab-btn">Optional verified review</a>
          </div>
          <a
            href="https://ayushahirahsalem.framer.website/build-in-code"
            className="lab-btn"
          >
            Explore build in code ↗
          </a>
        </section>
      </main>
    </div>
  );
}
