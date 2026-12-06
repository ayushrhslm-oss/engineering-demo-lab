# Hosted engineering lab architecture

This documents the independent public applications, not employer architecture or actual AWS/Azure provisioning.

```mermaid
flowchart LR
    U[React client] --> A[Typed HTTP endpoints]
    I[Platform authenticated identity] --> V[Verified quality endpoints]
    V --> D
    V --> S
    A --> D[Cloud / QC domain rules]
    D --> S[(D1 isolated session)]
    A --> R[Knowledge retrieval and source citation]
    R --> U
    U --> W[Optional browser model worker]
    W --> G[Verbatim source span gate and human review]
    P[Python + SQLite mart] --> J[Reproducible JSON]
    N[NumPy explanation experiment] --> J
    J --> U
```

## Data model and session lifecycle

The hosted adapter stores a bounded JSON document for each anonymous session and workflow. D1 table `demo_sessions` has `id`, `kind`, `payload`, `revision`, `expires_at`. The primary key is `(id, kind)`. A random HttpOnly cookie identifies the visitor; the route checks expiry and uses revision-aware updates. Reset removes only the visitor's demo record. The role selector intentionally models workflow behaviour and is not authentication.

```mermaid
sequenceDiagram
  participant C as Browser
  participant A as API
  participant D as Domain rules
  participant S as D1
  C->>A: Submit request with fictional fields
  A->>S: Read session and revision
  A->>D: Validate input and transition
  D-->>A: New state and event
  A->>S: Update if revision matches
  alt Revision updated
    S-->>A: Persisted
    A-->>C: Result and refreshed state
  else Stale revision
    A-->>C: Conflict, reload and review
  end
```

## API contract & verification

| Path                                     | Behaviour                                        | Verification                              |
| ---------------------------------------- | ------------------------------------------------ | ----------------------------------------- |
| `GET /api/catalogue`                     | Fictional AWS and Azure catalogues               | Valid catalogues and choices              |
| `POST /api/requests`                     | Validate and create                              | Role and field validation                 |
| `POST /api/requests/:id/actions`         | Approval, simulated provisioning, failure, retry | Ordering, invalid state and recovery      |
| `PATCH /api/reviews/:id/checks/:checkId` | Update required review evidence                  | Evidence note and locked states           |
| `POST /api/reviews/:id/decision`         | Approval or corrections                          | Required check gate                       |
| `GET /api/reviews/:id/export`            | Evidence CSV                                     | Export formatting                         |
| `POST /api/session/:kind/reset`          | Reset current session                            | Visitor separation and reset              |
| `POST /api/assistant/ask`                | Retrieval, cited answer, clarify or escalate     | Curated regression and separate query set |
| `GET /api/assistant/holdout`             | Separate expected and observed results           | Distinct scenarios and source checks      |
| `GET /api/assistant/challenge`           | Expanded regression evidence                     | Fixed labels and observed routing        |
| `GET /api/assistant/validation`          | Further untouched validation set                 | Actual outcome and source                 |
| `GET /api/readiness`                    | Read only storage readiness and correlation ID   | Live DB probe                             |
| `/api/verified/reviews/*`               | Platform identity scoped review records          | Identity and owner policy unit tests      |

## Architecture decisions

1. Separate original Node applications and a hosted adapter: domain logic remains inspectable, while the public demo stores bounded session data in D1 rather than a process-local file.
2. Enforce workflow rules on the server, not just disabled buttons; a state conflict requires user review instead of silently overwriting another request.
3. Keep guest operator and reviewer roles explicit but simulated. An optional verified quality path uses platform authenticated identity, private records and a server assigned reviewer role. A real enterprise deployment would need its own authorization hierarchy and approval policy; no customer environment is connected.
4. Keep AI retrieval available without model downloads. The optional FLAN T5 Small runs on the visitor's device and never triggers a service action. A generated span must occur in the cited source; otherwise the baseline remains the answer. This is a lexical gate, not a correctness guarantee.
5. Precompute deterministic data and research reports. Python source and CI reproduce the files; the public interface aggregates the reporting mart and reads explanation results without claiming live data or doctoral findings.

## Reliability and deployment plan

The smoke workflow verifies the critical paths and checks isolated sessions. Each API now has a request correlation ID and redacted structured log; a read only readiness endpoint performs a live database probe. The [operational runbook](readiness-runbook.md) explains recovery and release validation. An authentic production implementation would add rate limits, operational alerts, enterprise permission audit, representative concurrency and recovery testing, validated data retention and backup controls, and documented service objectives. Proposed metrics: request failure rate, time to approve, time to recover, stale revision count, quality gate violations, retriever source hit rate, unsupported-answer rate, model inference latency and human review acceptance. These are candidate operational measures, not observed enterprise results.

CI checks type safety, regression tests and a deployable build. Independent evaluation and environment review are required before connecting real cloud APIs. The public lab has no cloud provider credentials and cannot provision actual resources.
