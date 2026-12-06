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
          Three interactive demonstrations of how I connect product thinking,
          software engineering, quality and responsible AI. Explore the
          workflows and the decisions behind each build.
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
