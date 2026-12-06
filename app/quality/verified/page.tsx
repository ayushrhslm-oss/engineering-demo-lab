import App from "../../../features/quality/src/App";
import "../../../features/quality/src/scoped.css";
import { getChatGPTUser, chatGPTSignInPath, chatGPTSignOutPath } from "../../chatgpt-auth";
import { EvidenceFrame } from "../../../features/evidence/frame";

export const dynamic = "force-dynamic";
export const metadata = { title: "Private review workspace | Aiu Lab" };
export default async function VerifiedQuality() {
  const user = await getChatGPTUser();
  if (user) return <App verified signOutPath={chatGPTSignOutPath("/quality/verified")} />;
  return <EvidenceFrame kicker="QUALITY / OPTIONAL IDENTITY" title="Review with" accent="verified identity."
    description="A separate fictional workspace with platform sign in and server enforced ownership. The guest demonstration remains available without an account.">
    <section className="lab-panel">
      <h2>Access your own review records.</h2>
      <p>Sign in with ChatGPT to create an isolated review workspace. The server derives ownership from your authenticated identity and assigns the reviewer role. It does not store your name or email, and the fictional records expire after 24 hours.</p>
      <p>Please use fictional information only. This is independent engineering evidence, not employer authentication or integration.</p>
      <div className="review-buttons">
        <a className="lab-btn" href={chatGPTSignInPath("/quality/verified")} target="_top">Sign in with ChatGPT</a>
        <a className="lab-btn" href="/quality">Continue as guest</a>
      </div>
    </section>
  </EvidenceFrame>;
}
