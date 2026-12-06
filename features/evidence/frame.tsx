import type { ReactNode } from "react";

export function EvidenceFrame({
  kicker,
  title,
  accent,
  description,
  children,
}: {
  kicker: string;
  title: string;
  accent: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="lab">
      <header className="lab-nav">
        <a href="/" className="lab-brand">
          <span>a.</span>Aiu Lab
        </a>
        <a href="https://ayushahirahsalem.framer.website/" className="lab-link">
          ← Portfolio
        </a>
      </header>
      <main className="lab-main">
        <div className="lab-kicker">{kicker}</div>
        <h1>
          {title} <em>{accent}</em>
        </h1>
        <p className="lab-lead">{description}</p>
        {children}
        <section className="lab-panel lab-next">
          <h2>More from Aiu Lab.</h2>
          <p>
            Explore the working software, verification and decisions behind the
            independent portfolio projects.
          </p>
          <a className="lab-btn" href="/">
            Explore the demo hub
          </a>
        </section>
      </main>
    </div>
  );
}
