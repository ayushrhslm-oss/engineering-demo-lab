# Engineering readiness runbook

Independent fictional QC workspace, not employer production infrastructure. The public guest workflow remains available without login. Use the optional **[verified workspace](https://aiu-lab-engineering-demos.ayu-aiulab.chatgpt.site/quality/verified)** to examine identity based access and the **[readiness probe](https://aiu-lab-engineering-demos.ayu-aiulab.chatgpt.site/readiness)** for a live service check.

## Identity and authorization

Sites terminates authentication and supplies a site scoped authenticated subject to server code. The protected endpoints require a valid identity from that platform integration on every request. No application password or provider secret is needed. Anonymous access produces 401 rather than opening records. The authenticated subject is transformed to a stable owner key; a separate record kind isolates verified data from guest sessions. The user can act as the reviewer of their own fictional workspace; the server assigns that role independently of the request body. It is not a multiuser enterprise approval system. Names and emails are not stored. Fictional records expire after 24 hours and can be reset by their owner.

## Operational signals

| Signal | Observation | Decision |
| --- | --- | --- |
| Health endpoint | API responds | Check storage next |
| Readiness endpoint | Actual D1 SELECT, duration and correlation ID | Degraded result if storage fails |
| Request logs | Route family, HTTP method, status, elapsed time and correlation ID only | Trace errors by correlation ID, never inspect a visitor's records or questions |
| Revision conflict | Optimistic concurrency rejects stale writes | Reload, inspect and retry rather than overwriting |
| Model output gate | Exact source match and optional local inference duration | Retain the cited baseline if the model is unverified |

The live probe is an instantaneous sample, not historical uptime. There is no claim of a production SLO, real cloud provisioning, customer authentication or enterprise escalation. Suggested future SLOs need representative traffic, agreed availability windows, privacy reviewed alert routing, rate limits, recovery and incident drills.

## Operational playbook

1. Review health and storage readiness. Note the returned correlation ID and time.
2. If storage is degraded, preserve records, avoid retrying writes blindly and verify the provider service.
3. If a session expired or identity is missing, reopen through the official platform flow. Never bypass authentication.
4. If a revision conflicts, load the latest workspace, reconcile the checks, and repeat the decision.
5. Before release, run the automated policy and retrieval tests, type check, build and the hosted smoke test. Smoke additionally validates the public guest workflows, identity requirement, readiness and evaluation endpoints.
6. If a release is degraded, stop expansion, investigate structured logs and roll back to a known working deployment. Recheck the workflow afterward.

## Validation boundaries

Unit checks cover separate owner keys, missing identity and server assigned roles. Guest lifecycle, request order, revision handling, lock, export and isolation are exercised in smoke tests. The public test checks that an anonymous visitor cannot access the protected workspace. A sign in flow and authorized operation require a real platform account; do not simulate a real identity on the public deployment. This is a small portfolio implementation with no enterprise role hierarchy, independent security assessment or production scale guarantee.
