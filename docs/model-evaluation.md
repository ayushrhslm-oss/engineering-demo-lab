# Optional local language model: evaluation record

Reference run on 6 December 2026, using the local built browser demo and FLAN T5 Small, pinned ONNX revision `311454e83bc784267fd7eef5940ee854144abbec`, q8 WASM, greedy decoding, a 48-token limit and a single browser CPU thread. The browser runtime and model are optional; the no-download retrieval baseline remains the authoritative cited source.

## Observed results

| Measure                                                   |  Result |
| --------------------------------------------------------- | ------: |
| Original curated regression routing/source checks         | 16 / 16 |
| Separate curated routing/source checks                    | 10 / 10 |
| Answerable queries on which the model was invoked         |       7 |
| Generated text that matched an exact source span          |   4 / 7 |
| Accepted span containing the predeclared key phrase       |   3 / 7 |
| Out-of-scope/ambiguous queries where no model was invoked |   3 / 3 |

| Source ID | Source span gate | Key phrase | Inference time (ms) |
| --------- | ---------------- | ---------- | ------------------: |
| KB01      | Withheld         | No         |                 782 |
| KB02      | Accepted         | Yes        |                 230 |
| KB03      | Withheld         | No         |                 188 |
| KB04      | Accepted         | Yes        |                 477 |
| KB05      | Accepted         | No         |                 178 |
| KB06      | Accepted         | Yes        |                 121 |
| KB07      | Withheld         | No         |                 153 |

These device-specific measurements are illustrative and not a production latency service objective. An accepted span only proves lexical source overlap; the KB05 result shows why overlap is not a relevance or completeness guarantee. Unverified output was withheld, and a complete cited baseline remained available. A separate individual trial completed loading and inference, but its output was withheld. No paid API was used.

## Decision and next evaluation

Do not replace the reliable retrieval baseline with the model. The optional model demonstrates a bounded local inference path and a refusal to present unsupported generated text. A production study needs independently sampled representative questions, more than one reference answer where appropriate, human relevance and completeness adjudication, repeated device measurements, version and cost tracking, accessibility and privacy review, and model fallback monitoring. The figures above are not model accuracy, a production deployment claim or employer metrics.

## Expanded evaluation (6 December 2026)

The next iteration prelabelled 36 new scenarios before running the existing engine. It observed **23/36**, including 0/7 paraphrases and one erroneous answer routing for an action request. No actions were performed. The engine was then improved with explicit domain vocabulary and conservative action intent checks. This development challenge is now a regression set, not a blind test.

| Group | Baseline | Revised |
| --- | ---: | ---: |
| Direct tasks | 13/14 | 14/14 |
| Paraphrases | 0/7 | 7/7 |
| Ambiguous | 2/5 | 3/5 |
| Outside scope | 5/5 | 5/5 |
| Human approval | 3/5 | 5/5 |
| Total | 23/36 | 34/36 |

The revised 5/5 human approval scenarios produced no answered routes. A further 12 query validation set was authored after the iteration and not used to tune the engine: **10/12** matched. The two remaining differences were conservative clarification/escalation mismatches. This is manually curated internal validation, not independently sampled user traffic. Earlier 16 regression and 10 separate scenarios remain intact.

The expanded optional model evaluation selects 14 answerable rows and invokes inference only when the declared route and source match. The local telemetry view reports exact source acceptance, expected phrase, withheld output and median inference time. Manual review separately covers relevance, completeness, source support or explicit abstention, and leaving restricted actions to a human. No reviewer results are persisted or used for training.

Observed local browser reference run: 14/14 model trials completed, 2/14 exact source spans accepted, 0/14 expected key phrases matched, 12/14 withheld, median inference 451 ms. These are different prompts from the earlier seven case set, not a comparable accuracy estimate. The small model is inadequate as the sole answer mechanism for these tasks. Keep the full cited retrieval answer visible, and use the human review rubric before relying on the guidance.
