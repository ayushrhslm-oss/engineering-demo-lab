# Aiu Lab | Engineering demos

Independent portfolio demonstrations by Ayu Shahirah Salem. Six evidence pathways complement [the professional portfolio](https://ayushahirahsalem.framer.website/) without exposing proprietary implementation or claiming employer outcomes.

**[Open the live evidence hub](https://aiu-lab-engineering-demos.ayu-aiulab.chatgpt.site)** · [Architecture and delivery decisions](docs/architecture.md) · [Delivery evidence pack](docs/delivery-plan.md)

| Demo                         | What to inspect                                                                                                                         |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Multi cloud self service     | AWS and Azure catalogues, request intake, explicit state transitions, simulated recovery and traceable events                           |
| Quality control              | Requirement, design and implementation traceability, server enforced approval gates and CSV evidence                                    |
| Grounded knowledge assistant | Curated fictional knowledge, deterministic keyword retrieval, citations, abstention, escalation, human review and regression evaluation |
| Analytics intelligence       | Python ingestion, quality quarantine, SQLite reporting mart and responsive filters                                                      |
| Explainable AI notebook      | A reproducible NumPy experiment with validation selection, test-set PDP and ALE profiles                                                |
| Product delivery evidence    | Product charter, prioritisation, risk/dependency record, release and handover                                                           |

The cloud and quality apps reuse the frontend and domain rules from the [cloud source repository](https://github.com/ayushrhslm-oss/multi-cloud-self-service-portal) and [quality source repository](https://github.com/ayushrhslm-oss/quality-control-workspace). The hosted adapter replaces their local JSON storage with isolated D1 sessions. The assistant has an instant extractive retrieval baseline and an optional browser language model. Analytics and research reports are reproduced by [the Python and SQL pipeline](https://github.com/ayushrhslm-oss/analytics-intelligence-workspace) and [the explanation notebook](https://github.com/ayushrhslm-oss/explainable-ai-research-notebook), respectively.

## Architecture and boundaries

React and TypeScript clients call typed server routes. Cloud and quality routes apply domain rules before persisting a bounded fictional record set in D1. Each demo uses a random anonymous HttpOnly session cookie, expires after 24 hours, and rejects concurrent writes on stale revisions. Visitors can reset their own demo records. Demo role selectors are intentionally simulated, not authentication or enterprise permissions. No cloud provider, employer, or production deployment integration exists.

The assistant's server endpoint scores a fixed knowledge base against query terms, answers only when the highest scoring source clears the match threshold and is unambiguous, and quotes the source verbatim with version and match evidence. Otherwise it requests clarification or escalates. Human review buttons record UI session decisions only. No user questions are persisted by this application. The static evaluation suite is curated regression evidence, not a model benchmark.

**[Operational readiness](https://aiu-lab-engineering-demos.ayu-aiulab.chatgpt.site/readiness)** includes a live storage probe, request correlation IDs, redacted structured logs and a separate optional platform authenticated QC workspace. Signed in visitors own distinct fictional records for 24 hours with a server assigned reviewer role; guest access remains unchanged. See the [runbook](docs/readiness-runbook.md).

Optional on-device inference uses Transformers.js 3.8.1 and [FLAN T5 Small ONNX](https://huggingface.co/Xenova/flan-t5-small) (Apache 2.0), pinned to revision `311454e83bc784267fd7eef5940ee854144abbec`. Model weights are public and load only when the visitor chooses; inference is local, no paid API. Only a verbatim source span passes the lexical gate. This does not guarantee relevance, so a separate curated query set reports routing/source correctness, accepted source spans, expected phrase match and actual device inference time. Unsupported and ambiguous questions do not invoke the model. The original cited baseline remains authoritative if loading or validation fails.

The expanded evaluation reports the predeclared 36 scenario challenge (23/36 baseline, 34/36 after the iteration) and a further untouched 12 query validation set (10/12), with honest discrepancies, explicit human review criteria and local model telemetry. See [measured evaluation](docs/model-evaluation.md).

## Verify locally

Node.js 24 and pnpm 11 are suitable for this checkout.

```sh
pnpm install --frozen-lockfile
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

The built Worker runs through Wrangler locally. Apply the migration before the first run:

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_clammy_nighthawk.sql
pnpm start
```

Open `/cloud`, `/quality`, `/assistant`, `/analytics`, `/research-lab`, `/delivery`, `/readiness` and `/quality/verified`. The first six are the primary guest evidence pathways. Signed in access requires the hosted authentication platform. The assistant includes the original 26 scenarios, expanded 36 case regression challenge and 12 case subsequent validation. The first optional model run requires a sizeable download; the base demo remains usable without it.

With the local worker running, use its printed URL (normally port 8787): `node tests/hosted-smoke.mjs http://127.0.0.1:8787`. The check verifies all nine pages, the database readiness probe, anonymous verified access denial, cloud and quality workflows, isolation, reset, source grounding and expanded assistant evaluation.

## Delivery and limitations

This implementation was developed through AI assisted coding from an independent portfolio brief. It is intended for inspection, experimentation and verification. It does not reproduce any employer system or provide real cloud provisioning, production access control, a production LLM, real support escalation, or business impact metrics.

For a real deployment, add authenticated authorisation, abuse monitoring, retention policies, accessibility validation, representative independent evaluation, versioned source documentation, and controlled integrations. Production model integration would require an approved data and evaluation plan. The demo uses fictional records only; do not enter personal or company information.
