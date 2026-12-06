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
