# Aiu Lab | Engineering demos

Independent portfolio demonstrations by Ayu Shahirah Salem. The three interactive applications complement [the professional portfolio](https://ayushahirahsalem.framer.website/) without exposing proprietary implementation or claiming employer outcomes.

**[Open the live demo hub](https://aiu-lab-engineering-demos.ayu-aiulab.chatgpt.site)** · [Cloud portal](https://aiu-lab-engineering-demos.ayu-aiulab.chatgpt.site/cloud) · [Quality workspace](https://aiu-lab-engineering-demos.ayu-aiulab.chatgpt.site/quality) · [Knowledge assistant](https://aiu-lab-engineering-demos.ayu-aiulab.chatgpt.site/assistant)

| Demo                         | What to inspect                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Multi cloud self service     | AWS and Azure catalogues, request intake, explicit state transitions, simulated recovery and traceable events                           |
| Quality control              | Requirement, design and implementation traceability, server enforced approval gates and CSV evidence                                    |
| Grounded knowledge assistant | Curated fictional knowledge, deterministic keyword retrieval, citations, abstention, escalation, human review and regression evaluation |

The cloud and quality apps reuse the frontend and domain rules from the [cloud source repository](https://github.com/ayushrhslm-oss/multi-cloud-self-service-portal) and [quality source repository](https://github.com/ayushrhslm-oss/quality-control-workspace). The hosted adapter replaces their local JSON storage with isolated D1 sessions. The assistant is an independent extractive retrieval baseline: it does not use a hosted model or generate unsupported factual claims.

## Architecture and boundaries

React and TypeScript clients call typed server routes. Cloud and quality routes apply domain rules before persisting a bounded fictional record set in D1. Each demo uses a random anonymous HttpOnly session cookie, expires after 24 hours, and rejects concurrent writes on stale revisions. Visitors can reset their own demo records. Demo role selectors are intentionally simulated, not authentication or enterprise permissions. No cloud provider, employer, or production deployment integration exists.

The assistant's server endpoint scores a fixed knowledge base against query terms, answers only when the highest scoring source clears the match threshold and is unambiguous, and quotes the source verbatim with version and match evidence. Otherwise it requests clarification or escalates. Human review buttons record UI session decisions only. No user questions are persisted by this application. The static evaluation suite is curated regression evidence, not a model benchmark.

## Verify locally

Node.js 24 and pnpm 11 are suitable for this checkout.

```sh
pnpm install --frozen-lockfile
pnpm exec tsc --noEmit
node --experimental-strip-types --test features/assistant/engine.test.ts
pnpm build
```

The built Worker runs through Wrangler locally. Apply the migration before the first run:

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_clammy_nighthawk.sql
pnpm start
```

Open `/cloud`, `/quality` and `/assistant`. The assistant evaluation runs 16 curated scenarios; it separately asserts that unsupported inputs and attempts to override guidance do not fabricate citations.

With the local worker running on port 4110 (use `pnpm start -- --port 4110`), run `node tests/hosted-smoke.mjs` to verify page availability, cloud request lifecycle and recovery, review approval gates and export, session isolation, session reset, source grounding and assistant fallback behaviour.

The same smoke test passed against the published site. The 16 curated assistant scenarios also passed; neither number represents employer impact or production model accuracy.

## Delivery and limitations

This implementation was developed through AI assisted coding from an independent portfolio brief. It is intended for inspection, experimentation and verification. It does not reproduce any employer system or provide real cloud provisioning, production access control, a production LLM, real support escalation, or business impact metrics.

For a real deployment, add authenticated authorisation, abuse monitoring, retention policies, accessibility validation, representative evaluation with a separate holdout dataset, versioned source documentation, and controlled integrations. Model integration would require an approved data and evaluation plan. The demo uses fictional records only; do not enter personal or company information.
