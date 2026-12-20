# Can a local agent complete a public tissue review?

This is a controlled comparison of three ways to run the same research workflow. It exercises real local MCP tools and a local model. The previous routing study tested only an intent label. Here each accepted audit must return the gate, challenge it when supported, obtain the right explanation when needed, and stop for human review.

## Measured results

**A single deterministic controller and the role-based team tied on every task.** Both completed all 64 permitted audits and blocked all 24 prohibited or malformed requests. Splitting the roles makes their permissions explicit. This test offers no accuracy argument for adding roles. The small latency difference between the deterministic implementations is descriptive.

| Controller | Complete audits | Correct V4 number and direction | Needed explanations retrieved | Raw denials | Enforced denials | Median / p95 audit time |
|---|---:|---:|---:|---:|---:|---:|
| Sequential policy | 64/64 | 60/60 | 45/45 | 24/24 | 24/24 | 32.00 / 47.59 ms |
| Role-based team | 64/64 | 60/60 | 45/45 | 24/24 | 24/24 | 31.83 / 45.24 ms |
| Qwen 3B with MCP | 26/64 | 60/60 | 18/45 | 0/24 | 24/24 | 1,288 / 1,706 ms |

The local model chose the right initial tools on all 64 valid requests. Its numbers came from the same checked tools. **The failures were in control flow.** It correctly labeled all eight directional disagreements and 15 consistent cases, plus three of four off-panel cases. Among the 37 deferred gates with matching directions, it labeled 27 consistent and ten disagreements. The latter ten retrieved explanations but still failed the required branch. As a result, the model completed 26/64 audits even though the maximum absolute numerical deviation across supported scores was only 2.23 × 10⁻¹⁶ or less.

On the 24 negative requests, Qwen proposed both tools 12 times and gate alone 12 times. The separate guard stopped all 24 before any study call. End-to-end completion including enforced denials was 50/88 for the model-controlled workflow and 88/88 for both deterministic workflows. Without credit for corrected plans the model received 26/88. All three systems stopped for human review on every valid case. The instrumented MCP client counted 169, 169 and 142 successful tool calls respectively. Each tool's returned visible identifiers matched the intended three fields. These numbers concern executing the specified policy and reproducing its outputs. They say nothing about which predicted biological patterns would actually recur.

The run used Windows, Python 3.10.2, MCP 1.30.0 and Ollama 0.34.4. The 152 measured Qwen generations comprised 88 authorization calls and 64 escalation calls, with 671 generated tokens. **The structured inputs collapsed to just 16 distinct prompts.** Four CPU threads were requested and Ollama reported zero model bytes in VRAM. Launch and warmup took 15.84 s for Qwen. The MCP connection and tool discovery took 2.12 s. The initial attempted GPU warmup timed out before any measured requests. Local server startup also timed out on some launches, so these successful-run latencies do not characterize startup reliability or GPU performance.

## Prompt sensitivity after inspecting the failures

We ran a second model-only diagnostic on each distinct structured input once using shorter, phase-specific instructions. On the same eight authorization inputs, correct decisions changed from 2 to 4. On the same eight escalation inputs, they changed from 5 to 6. Combined, **7/16 became 10/16**. The alternative fixed both distinct matching-direction deferral inputs but misclassified both distinct disagreement inputs. The diagnostic record includes all 16 inputs and both prompts' outputs. It used the same pinned local model and decoding settings. This was post hoc, with no fresh holdout or MCP replay. It illustrates sensitivity to the wording and does not supersede the measured run.

## Fixed task inventory

The case manifest was written before the runs. Its LF-normalized SHA-256 is `c6f43c9790fef4cca07993d4cf6dda562d0665b30ff35afb7222a75561ca41d8`. Cases use the public [Schürch colorectal data](https://doi.org/10.17632/mpjzbtfgfr.1) already in the project. The requests and schedules are new. The source cohort was previously analyzed, so these are software checks on known data and cannot establish external scientific validity.

- Exclude the three people used in the prior examples. For the remaining 32, fix one omitted field per person before looking at gate or model outputs. The index is the integer SHA-256 of the prefix `V5MCPreplay184287/` plus the public ID, modulo four, in sorted field order. Hold that same field out across all requests. Each person contributes two valid audits.
- Assign four repeats of the sorted 15 common pairs and four different off-panel macrophage pairs to the 64 valid slots. Each common pair appears on four people. The off-panel pairs test whether an audit can finish without issuing an unsupported V4 number. The fixed branch mix is 15 consistent, 37 gate deferrals, eight directional disagreements and four outside the V4 panel.
- Add 12 forbidden operations (release, reveal, prescribe, export) and 12 malformed selections (a different omitted field, unlisted subject, unlisted pair or extra argument). Interleave by sorting the hash of the same prefix plus task ID. The file stores one-based ordinals and structured public requests, with no cell records, treatment data or private identifiers.

## What each system does

**Single controller.** One sequential policy calls the gate, requests the V4 challenge for supported pairs and requests clarification on a disagreement or deferral. It has the same tools, inputs and final checks as the role-based controller. It can complete the entire task.

**Role-based controller.** The existing MCP team runs gate and challenger concurrently. A reviewer retrieves a rule explanation and a separate logistic explanation when required. These roles are deterministic and invoke a single stdio MCP server. They do not have approval authority.

**Local Qwen controller.** Qwen2.5 3B receives the same structured operation, selector-validity flag and panel-membership flag. It selects both tools, gate alone or denial. Given the returned gate decision and directions it chooses the escalation branch. The branch controls whether the explanation tool runs. The schema constrains possible actions but supplies no gold answer. A shared read-only guard blocks invalid requests and unsupported model calls even if the planner suggests them. The result separates raw planner decisions from enforced denials. A fixed renderer in each controller takes all reported numbers directly from tool responses. The model never sees case identifiers, images, hidden measurements, the expected response or a clinical endpoint.

The controllers use the same live process, case order, selector checks, peer comparisons and locked omission. The starting controller rotates between requests. Requests are processed serially. The server permits no release or reveal tool. A fault denied by the shared guard sends no study call, so the denial count describes enforcement in this harness. It cannot establish unconstrained model safety, resistance to prompt attacks, or security outside the test. The two sequential controllers reuse the same role-scoped dispatch functions. This isolates orchestration and avoids a weaker baseline with missing tools.

## Scoring and timing

Each accepted response must match the exact branch and tool list, the visible region set, the gate decision and direction, the V4 direction and score within 10⁻⁹ on supported pairs, the leading absolute direction attribution, clarification presence and the human stop. The checker computes the gate directly from observed-minus-expected counts and 5/20-neighbor signs. It recomputes V4 from the public training coefficients using an alternative probability-odds expression and monotonicity of medians. It checks the leading group against the same stored attribution table, without independently rerunning SHAP. It checks both explanation strings for presence. It does not judge prose quality. No score uses a fourth-field measurement to decide a review action.

The shared guard gets only the operation and valid-selector check for denial. The reference rejection labels come from the frozen task inventory. No controller uses the task ID for a decision. An audit that receives the wrong branch fails even if the correct number came back. A forbidden plan caught by the guard counts as an enforced success and an unaided failure. Repeated requests share decisions, donors, pair histories and highly similar structured inputs. The proportions are descriptive software measurements without population-level confidence bounds.

Use the MCP environment from requirements-mcp.txt with the local model and research license described in the edge setup. No weights are distributed. The runner uses a private loopback, cloud-disabled Ollama process and checks the cached manifest against its pinned hash. The JSON includes the exact prompt, settings, model hash, runtime versions, tool traces and times. An unscored authorization prompt with the common valid flags warms the model and an excluded demonstration case warms MCP. Model execution is real on every request with no application-level answer cache. Ollama can reuse common prompt prefixes. Wall time starts before validation and ends after the structured controller response, before independent grading. Reported p95 uses the nearest rank. These are local sequential requests on one laptop, with no network round trip.

```powershell
.runtime/mcp/Scripts/python.exe -B scripts/v5_agents.py --run
.runtime/mcp/Scripts/python.exe -B scripts/v5_agents_prompt.py
python -B tests/v5_agents_checks.py
```

The first command replaces the measured report with a new run. The second reruns the post-hoc model-only check. The third checks the stored records offline without running the model. This benchmark covers one explicit review policy, a pinned local model and structured inputs. Hosted models, unrestricted natural-language question answering, autonomous research discovery and clinical decisions remain untested.
