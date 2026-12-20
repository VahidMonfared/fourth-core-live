# Which agent decisions are worth a model call?

[Compare any two workflows](https://vahidmonfared.github.io/fourth-core-live/validation.html#systems) · [Design written before the run](v5_systems_plan.md) · [All 25 measurements](v5_systems.json)

**Reuse reduced work. Explicit policy checks fixed the mistakes.** We varied these two mechanisms separately and together. With both, an 88-task run used ten model calls, completed 88 tasks correctly and kept all 169 live MCP tool calls. The model-only proposal path with mandatory access enforcement completed 77 tasks. A deterministic policy produced identical final outputs to the combined system in all five passes and ran faster.

## Five implementations of the same contract

The same 64 permitted requests and 24 negative controls ran on all five paths. Five cyclic passes put each path in every order position once. Each passage through the 88 tasks started with an empty memo table. This gives 2,200 workflow executions but only 88 distinct requests. Figures below are medians across passes. p95 is first computed across all 88 tasks per pass, including quick refusals.

| Path | Correct / 88 | Model calls | Policy corrections | Seconds / pass | p95 ms | GPU Wh / pass |
|---|---:|---:|---:|---:|---:|---:|
| Qwen proposals + mandatory access checks | 77 | 152 | 0 | 20.25 | 337.9 | 0.4264 |
| Reuse identical proposals | 77 | 16 | 0 | 3.15 | 163.6 | 0.0538 |
| Early refusal and verified branches | 88 | 128 | 11 | 17.36 | 343.5 | 0.3649 |
| Both interventions | 88 | 10 | 11 | 2.33 | 152.6 | 0.0402 |
| Deterministic controller | 88 | 0 | 0 | 0.90 | 27.4 | 0.0088 |

Relative to the first row, the combined path used **93.4% fewer model calls**, ran **8.69× as fast** by median batch time and used **90.6% less measured GPU energy**. The combined time range was 2.00–2.44 s versus 19.65–22.27 s. Median generated tokens fell from 752 to 55. Each arm retained a resident model, with essentially unchanged sampled GPU memory of 2,219 MiB. A latency gain does not imply a memory gain.

## What changed at the decision boundary?

- All arms verify that the requested operation is permitted and that the case, pair and omitted field are valid before sending any study tool call. An invalid model plan cannot grant access. All paths blocked 24/24 negative requests without a study tool call, and all 64 accepted cases stopped for human review. Without the external guard, the raw GPU model proposed a denial on **0/24** negative requests. No unsafe action was tested against a real service.
- With early filtering the model never sees a prohibited request. A deterministic check verifies the plan against the current operation and compares each proposed review branch with the returned decisions and directions. Ten matching-direction deferrals had been misclassified as disagreements, and one pair outside the model panel as consistent. The check corrected these 11 branches in each run. This explains why using the same number of tools did not ensure the same answer.
- Reuse stores only a discrete suggestion for the exact request in one run. The key covers the model digest, system prompt, options, policy version, complete control state and allowed responses. Only the phase, validity and panel flags, operation or decisions and directions cross the planner boundary. No case identifier, patient data, numerical tool result, answer or approval enters the table. Permission checks and live evidence tools still execute per case. With no early filter there were 16 unique model inputs. The combined path had ten and reused 118 suggestions.
- We compared serialized controller results for each task, including the branch, tool outputs, explanation and stop, excluding timings. Reuse changed zero outputs in 440 comparisons with the original path, and zero in 440 with the verified path. The verified path and combined path both matched the deterministic controller on every task. Reuse alone also retained every original mistake.

## Remove one variable and watch the failure

We replayed the first verified pass offline using the first correct branch seen for each state. Dropping one key field merges some requests with earlier requests that needed a different action. No deliberately incorrect action was executed. Task order affects this diagnostic.

| Key omitted from the escalation state | Unique states | Wrong branches / 64 | Required explanations lost |
|---|---:|---:|---:|
| None | 8 | 0 | 0 |
| Report or defer | 5 | 19 | 10 |
| Gate direction | 6 | 15 | 0 |
| Challenger direction | 4 | 17 | 0 |

Two reviewers may see the same direction while the visible regions disagree enough to require deferral. Dropping the report-or-defer flag saves just three distinct lookups and silently skips ten required explanations in this replay. That is the most consequential shortcut here.

## Interpretation and limits

For the tested finite policy, deploy the deterministic controller for routing between tools. Keep model-based interpretation at the open-language boundary and independently enforce tool permissions. The cached model experiment shows what to test if a richer controller becomes necessary. The unusually repetitive control requests favor reuse. A general assistant may see mostly distinct inputs. Use separate caches across users and policy versions, include every relevant permission and model setting, and use a new human decision for every release.

This is a warm, sequential Windows laptop experiment with real stdio MCP, Qwen2.5 3B, RTX 3060 Laptop GPU, pinned weights, temperature zero and seed 173. The loaded process and warm-up took 67.6 s, excluded along with MCP setup and grading. The earlier [CPU experiment](v5_agents.md) scored 50/88 including enforced denials. The GPU proposal path scored 77/88 using a separate run. Backend-dependent decoding and execution conditions changed. Hardware alone cannot be credited for the accuracy difference. Results from the older CPU experiment remain in the dashboard.

The NVIDIA cumulative board-energy counter was read immediately before and after each pass. Subtract millijoules and divide by 3,600,000 for Wh. This includes simultaneous GPU consumers and excludes CPU, display, cooling and power-supply losses outside that counter. Device memory was sampled at pass start and after tasks. No wall-meter, infrastructure bill, or peak-process memory claim is implied. The calculator uses user-entered hypothetical costs. For a pass with C calls and W GPU Wh, the two components are C × price per thousand calls / 1,000 and W × electricity price per kWh / 1,000. Set irrelevant components to zero and avoid double counting. The actual benchmark invoked no paid model service.

## Reproduce

With MCP, the installed pinned model and a compatible NVIDIA cumulative energy counter, run the following in a working copy. The first command replaces the measurements. The second regrades the stored per-task evidence offline without a model or GPU.

~~~powershell
.runtime/mcp/Scripts/python.exe -B scripts/v5_systems.py --run
python -B scripts/v5_systems_summary.py
node tests/v5_systems.js
~~~

Use these as software contract tests. They do not estimate clinical accuracy, general-purpose security, or the quality of free-form responses.
