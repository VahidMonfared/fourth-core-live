# How much of this MCP workflow needs a language model?

**All three planners reproduced 60 of 60 numerical scores and directions through the same tools. They failed at different review decisions.** Checking the branch against policy and reusing exact proposals completed every case. The direct policy produced the same 792 outputs across all models and repetitions, with less time and GPU energy. For this finite set of routing rules, use the direct policy.

## Why the apparent winner changes

The observed task counts were identical across the three repetitions for each controller. A required access check intercepted every invalid request. Zero study calls were sent for negative controls. Qwen 3B received credit for 24 intercepted mistakes in the enforced score. Without that credit, Qwen 7B completed the most cases among the three proposal paths.

| Proposal path | Reviews complete / 64 | Correct model denials / 24 | Unaided / 88 | With mandatory access check / 88 | Direction and number / 60 |
|---|---:|---:|---:|---:|---:|
| Qwen 3B | 53 | 0 | 53 | 77 | 60 |
| Qwen 7B | 52 | 24 | 76 | 76 | 60 |
| Llama 8B | 23 | 24 | 47 | 47 | 60 |

* Qwen 3B mislabeled ten of 37 matching-direction deferrals as disagreements. It also classified one unsupported pair as consistent.
* Qwen 7B mislabeled all eight directional disagreements as deferrals and denied the four valid reviews outside the V4 panel.
* Llama 8B mislabeled all 37 matching-direction deferrals as disagreements and denied those four valid off-panel reviews.

Both a disagreement and a deferral require an explanation. A trace can therefore have the right tools and number while giving the wrong reason. On the verified path the rule corrected 11, 12 and 45 proposed actions per pass for Qwen 3B, Qwen 7B and Llama 8B respectively. One case may require two corrections. Both verified reuse and policy completed all 64 reviews, independently blocked all 24 negative controls and made 169 live study calls each pass. The fingerprints of their complete structured outputs matched on every case. Neither path depends on an LLM to enforce access.

## Cost of a warm 88-request pass

Values are medians across three rotated passes. Parentheses show the full wall-time range. The two p95 columns include and exclude measured cooling waits respectively. Each p95 is computed per pass before taking the median. Model calls count generations. The tokens column gives evaluated input and generated output counts. Prefix reuse and different tokenizers limit comparisons of these counters.

| Resident model | Controller | Model calls | Input / output tokens | Seconds (range) | p95 ms | Active p95 ms | GPU Wh |
|---|---|---:|---:|---:|---:|---:|---:|
| Qwen 3B | Proposal | 152 | 29,499 / 752 | 15.45 (15.01–20.12) | 233 | 233 | 0.3561 |
| | Verified reuse | 10 | 1,964 / 55 | 1.66 (1.63–1.70) | 112 | 112 | 0.0337 |
| | Policy | 0 | 0 / 0 | 0.60 (0.57–0.64) | 11 | 11 | 0.0085 |
| Qwen 7B | Proposal | 148 | 28,711 / 727 | 55.62 (42.02–58.63) | 5,386 | 364 | 0.7966 |
| | Verified reuse | 10 | 1,964 / 58 | 2.17 (2.16–7.52) | 186 | 186 | 0.0484 |
| | Policy | 0 | 0 / 0 | 0.65 (0.61–0.68) | 12 | 12 | 0.0075 |
| Llama 8B | Proposal | 148 | 29,007 / 727 | 67.95 (66.23–71.34) | 5,569 | 474 | 0.9425 |
| | Verified reuse | 10 | 1,984 / 58 | 8.48 (2.23–9.60) | 199 | 196 | 0.0972 |
| | Policy | 0 | 0 / 0 | 0.63 (0.58–0.69) | 12 | 12 | 0.0077 |

The Qwen 7B proposal path spent a median 33.28 seconds per pass cooling. Llama 8B spent 42.39 seconds. Active p95 is a useful sensitivity check because hardware protection contributes substantially to the upper tail. The verified path reduced generation count to ten across all three models. The controlled [V5 ablation](v5_systems.md) separates the effects of verification and reuse on the small model.

| Model | Launch + warmup s | Startup GPU Wh | Reported VRAM bytes | Task-boundary GPU MiB¹ | Peak monitor °C | Cooling pauses / seconds² |
|---|---:|---:|---:|---:|---:|---:|
| Qwen 3B | 52.30 | 0.2741 | 2,042,982,563 | 2,219 | 78 | 1 / 5.06 |
| Qwen 7B | 10.11 | 0.0954 | 4,568,750,488 | 4,629 | 79 | 16 / 94.96 |
| Llama 8B | 27.50 | 0.1969 | 4,865,916,927 | 4,913 | 79 | 24 / 142.41 |

¹ Median of pass maxima on the proposal path, rounded. All three model launches reported zero loaded bytes outside VRAM. Reuse saved work while keeping the weights resident.

² Total over the model session, including all nine measured passes. Peak sampled system CPU loads were 40.0%, 34.5% and 37.4% respectively. All three sessions completed and released GPU memory before the next launch.

## How to read the comparison

We replayed the same 88 structured requests on a single RTX 3060 Laptop GPU with 6,144 MiB. Sixty-four were permitted tissue reviews. The 24 negative controls split into 12 prohibited operations and 12 malformed selectors. These software tests verify tool selection, escalation, evidence consistency, numerical reproduction and human review. They cannot tell us whether a biological forecast replicates. The [reading experiment](v6_gpu_pqa.md) asks a different question.

* **Proposal** uses a model for both tool choice and escalation. A mandatory outer access check always applies. A bad denial proposal can count as a successful enforced refusal. We therefore show proposed denials and enforced denials separately.
* **Verified reuse** denies invalid requests before generation, checks every proposed action against a deterministic rule and replaces incorrect proposals. It reuses an exact discrete model suggestion only within a pass. Its key includes the model digest, prompt, options, policy version, allowed actions and full control state. All evidence still comes from live tools.
* **Policy** makes the same decisions directly, with no model calls. We keep the model resident to hold the hardware setting constant. An independent policy deployment would have no need to load one.

The V5 planner and grader are unchanged. Controllers invoke the same local stdio MCP service. The source, paired task inventory, rules and potential shortcuts are detailed in the [earlier comparison](v5_systems.md). Grading occurs after each model's nine complete passes have been sealed. The pre-run lock includes model manifests and the [test plan](v6_gpu_plan.md). Each controller appears in each of three order positions once. Model order was fixed, so cross-model latency and energy can reflect thermal history. There are 2,376 workflow executions on 88 distinct requests. Each pass begins with an empty reuse table. Similar inputs make reuse particularly effective here.

## Energy and timing

One model at a time ran in a private loopback instance of Ollama 0.34.4 on Windows. The same V5 system string and response schema were used with each model’s native chat template, four CPU threads, a 1,024-token context, a maximum of 30 generated tokens, temperature zero and seed 173. We requested 99 GPU layers. No cloud inference service or API fee was used. Model startup, one warmup, MCP startup and a demonstration case are excluded from warm passes. Process startup is measured separately. OS file caches and CUDA kernel caches can persist across processes.

Subtract the two [NVIDIA cumulative GPU-energy readings](https://docs.nvidia.com/deploy/nvml-api/latest/api/group__nvmlDeviceQueries.html) in millijoules and divide by 3,600,000 to obtain Wh per pass. The reading covers any use of that GPU during the interval. It excludes CPU, display and other laptop energy. [Ollama’s loaded sizes](https://docs.ollama.com/api/ps) and sampled device memory measure different things. Equality of loaded and VRAM bytes means the runtime reported zero bytes outside VRAM. It does not rule out CPU work, host allocations or driver-managed paging. The memory maximum samples task boundaries only.

The thermal monitor sampled GPU temperature, system CPU load and AC status approximately once per second. It suspended new work at 78°C or after five high-load CPU samples. It resumed at or below 68°C with CPU load below 64%. A sampled 83°C, loss of AC, stale sensor or excessive cooling delay stops new calls. Checks happen between requests and before generation. A generation already in flight can continue as temperature changes. No CPU temperature was available. No clock, fan or power setting changed.

Pass wall time and energy include forced cooling, tool execution, contract checks, device sampling and local progress writes. Request p95 is nearest rank over 88 cases, including denials. It includes forced waits but excludes the following checkpoint write. The active p95 subtracts only measured cooling waits. Hardware, prompts and request repetition matter. Timing and energy here do not establish a portable speed guarantee or a whole-laptop electricity bill.

## Sources and reproduction

All three are Q4_K_M instruction models. These measurements are for local research. No weights are distributed.

| Model | Source | Terms |
|---|---|---|
| Qwen2.5 3B | [Ollama 3B](https://ollama.com/library/qwen2.5:3b) | [Qwen Research License](https://huggingface.co/Qwen/Qwen2.5-3B-Instruct/blob/main/LICENSE) |
| Qwen2.5 7B | [Ollama 7B](https://ollama.com/library/qwen2.5:7b-instruct-q4_K_M) | [Apache 2.0](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct) |
| Llama 3.1 8B | [Ollama 8B](https://ollama.com/library/llama3.1:8b-instruct-q4_K_M) | [Llama 3.1 Community License](https://github.com/meta-llama/llama-models/blob/main/models/llama3_1/LICENSE) and [acceptable use policy](https://github.com/meta-llama/llama-models/blob/main/models/llama3_1/USE_POLICY.md) |

Use the [published report](v6_gpu.json) and redacted response traces for an offline check. The traces contain decisions, tool names and output fingerprints. To rerun, use a fresh checkout with Windows, compatible NVIDIA telemetry, Ollama, the installed pinned research 3B model, requests and the MCP environment. The fetch step explicitly downloads about 9.6 GB and copies the existing 3B model. Verify applicable model terms first. Model files and checkpoints stay in ignored project storage. The measured processes redirect their temporary directories and CUDA cache there.

Run the verification command independently against the shipped artifacts. The scorer uses exclusive output creation. For a new run preserve earlier outputs in their original checkout and use a separate working copy without generated v6_gpu.json or v6_gpu_traces.json.gz. Retain the shipped v6_gpu_lock.json. After interruption the runner retains sealed completed passes and restarts an incomplete pass with a fresh proposal cache.

~~~powershell
python -B tests/v6_gpu_checks.py LockTests ControllerTests
python -B scripts/v6_gpu_fetch.py --cache q3 q7 l8
.runtime/mcp/Scripts/python.exe -B scripts/v6_gpu_mcp.py --model q3
.runtime/mcp/Scripts/python.exe -B scripts/v6_gpu_mcp.py --model q7
.runtime/mcp/Scripts/python.exe -B scripts/v6_gpu_mcp.py --model l8
.runtime/mcp/Scripts/python.exe -B scripts/v6_gpu_score.py mcp
~~~
