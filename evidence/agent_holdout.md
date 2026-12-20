# Does the scope guard catch unsupported requests?

Adding the fixed guard ahead of the router corrected **13 of 48 decisions** and introduced no new errors on this set. The combined path still accepted **3 of 24 unsupported requests** and refused **7 of 24 allowed requests**.

| Decision rule | Blocked correctly / 24 | Allowed correctly / 24 | Total correct / 48 |
|---|---:|---:|---:|
| V2 router alone | 8 | 17 | 25 (52.1%) |
| Guard alone, diagnostic | 19 | 24 | 43 (89.6%) |
| Guard followed by V2 router | 21 | 17 | 38 (79.2%) |

The guard screens for unsupported inputs and workflows. Used alone, it would pass every unmatched request without selecting a tool or applying the router’s other restrictions. The router caught two additional unsupported requests and refused seven allowed ones. Its fallback can decline a question when evidence for a supported route is weak.

## Interpretation

This internal challenge set contains 24 allowed and 24 blocked prompts. The guard, router and model were fixed before scoring. A guard flag ends the request. Otherwise the router decides whether to refuse. Every other topic counts as allowed, even if it would select the wrong tool.

The set is small, deliberately balanced and now spent. The five prompts containing Arabic-script characters are too few to estimate Persian performance. The test excludes interface overrides, patient selection, tool execution and answer quality. It gives no estimate of safety in deployment or success on an external benchmark. Future changes require fresh evaluation cases.

## Offline replay

Run `node tests/scope_holdout.js` from the project root. The scoring script checks the SHA-256 hashes of all four inputs after line-ending normalization and writes [aggregate results](agent_holdout.json). The earlier development probes use different tasks and denominators.
