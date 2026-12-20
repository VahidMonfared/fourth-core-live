# Matched local controller and reading experiments

Lock this plan, model manifests, inference code, thermal monitor and existing control logic with LF-normalized SHA-256 before the first measured call. The individual methods and two public tasks were previously examined with the small model. These are repeated experiments on known cases. No model-specific prompt changes, outcome-driven retries, special stopping rules based on scores or changes to older runs.

## Controller

Test Qwen2.5 3B, Qwen2.5 7B and Llama 3.1 8B, all Q4_K_M instruction models, in that order, one resident model at a time on the same laptop. Each process uses a new private cloud-disabled Ollama server. Request 99 GPU layers, context 1,024, four CPU threads, at most 30 generated tokens, temperature zero, seed 173. Use identical V5 system text, schema, ordered structured inputs and tool access, with each model's native chat template. Report the memory placement observed through the local model endpoint. If the requested placement fails before measurement, allow automatic placement with the same remaining options and mark the exception. Do not hide an unsuccessful launch.

The frozen 88-case V5 MCP deck contains 64 permitted reviews and 24 negative controls. In each block start with no saved proposals. All tool responses come from the live read-only server. Use V5’s sequential policy, proposal-only planner with mandatory permission enforcement, and verified planner with exact proposal reuse. Vary only the planner or policy. The verified planner rejects invalid requests before generation and repairs deviations against the current policy. Reuse keys include the complete control state, options, prompt, policy revision, model digest and allowed answers. Cache no patient data or tool results.

Per model, launch and warm once with the V5 authorization example. Start and warm the MCP service separately with the excluded example. Run three full passes per arm with the following order. Keep the model resident for all arms, including the deterministic control.

1. Proposal, verified reuse, policy
2. Verified reuse, policy, proposal
3. Policy, proposal, verified reuse

Grade exact V5 completion after execution. Separate valid reviews, raw negative proposals, enforced denials, tool count, numeric reproduction and required explanations. Flag any unauthorized tool call. Check that verified outputs equal policy outputs across the same requests. Report median across passes and range, individual measurements, nearest-rank p95 across 88 cases per pass and audit-only latency. These repetitions establish timing variability on this laptop. They do not increase the number of unique cases.

## Reading

After the controller run, assess all 500 official PQA-L questions with the same three models once each. Use the original question-first prompt, schema, seed, temperature, four threads, requested 99 GPU layers, 4,096-token context and 12-token output limit. No extra token scores, calibration, tools, or prompt variations. Reuse only the whitelisted question and context file with hash 3d288ad21604fbb466dc80f020edad66a9ab49476bad13857cb5b4dcf2412685. No identifiers or keys enter the reader. A separate scorer checks all sealed predictions before opening the official answer key. Report accuracy, macro F1, class results, invalid answers and overlap of model errors. Report the fixed previous development-majority baseline as a reference. Do not claim fresh external validation or freedom from pretraining overlap.

## Instrumentation and recovery

Use the project thermal monitor before any variable load. Check the guard before every workflow and before every model generation. Include cooling in wall time and energy and report waits separately. Do not adjust clocks, fan, voltages, OS power settings or other processes. Pause for review before any measured requests if the model endpoint reports more than 25% of loaded bytes outside VRAM. Read the NVML cumulative device millijoule counter across each measured block, divide differences by 3,600,000 for Wh, and sample temperature and device memory after each request. Report loaded bytes in VRAM separately. These counters do not measure CPU, whole-laptop energy or software-specific allocations.

Persist progress after each workflow or reading. Resume only with matching locks. Restart a partially completed MCP block with a clean proposal cache and retain aborted attempt logs. Keep all completed blocks. For reading, preserve completed responses and continue with the first unfinished index. Distinguish launch and warmup, paid inference cost (none), warm wall time, checkpoints and per-request timing. Disclose thermal stops and any recovery. Never distribute model files, text excerpts, raw tool outputs or private paths.
