# Planner ablation protocol

This exploratory systems experiment uses the already scored public 88-request MCP deck. It is a regression and cost experiment. It has no new clinical endpoints. Earlier errors, the branching policy and the number of unique prompt inputs are known.

Run local Qwen2.5 3B on the RTX laptop, using the prior authorization and escalation prompt, seed 173 and temperature zero. Separate one warm-up and server setup. Keep all tool calls real. Use five passes per arm in cyclic order with each arm once at each position. Use an empty memo table at the start of every pass. No new prompt tuning.

1. Baseline model proposals, with mandatory access enforcement.
2. Repeat with exact reuse of identical model proposals within one pass.
3. Enforce scope before inference and verify each proposed action against the tool policy. Correct divergent branches.
4. Combine the two changes.
5. Use the same deterministic workflow without model calls, keeping the loaded model resident.

All arms validate permission for every request, have no reveal tool, and must stop for review. The in-memory cache is confined to one execution context and one immutable configuration. It never contains patient identifiers, tool results, evidence, final answers, approvals or model-generated text. Only allowlisted discrete proposals can be reused. Recheck scope, the supplied omission and case on every request. Measure correct workflows, enforced denials, actual tool sends, stop count, model invocations, branch overrides, wall time, p95 and gross GPU energy by NVIDIA board counter where available. Report paired output changes and the range across runs, including failures. No price or efficiency claim extends to a commercial model, total system power or different question mix.

For a negative control, remove a single variable from the escalation key in a simulated replay of the observed inputs. Quantify collisions between policy branches using a first-seen answer. Never execute these deliberately flawed actions. Score after recording the calls.
