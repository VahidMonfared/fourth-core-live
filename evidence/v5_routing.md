# The cost of a routing shortcut

On the same 100 questions, the laptop’s 3B hybrid routed 81 correctly using 31 model calls. Running 7B on every question in GitHub Actions gave 72 correct in 100 calls. **The hybrid missed four mandatory refusals.** All three model-only runs recognized all 20 required refusals. An intent prediction cannot grant permission to act.

[Hosted run](https://github.com/VahidMonfared/fourth-core-live/actions/runs/50588835458) · [Exact revision and workflow](https://github.com/VahidMonfared/fourth-core-live/blob/22391c6749661aa11e1c09df6372a6bffe5dc68e/.github/workflows/v5.yml) · [Recorded outputs](v5_cloud_raw.json) · [Paired scores](v5_routing.json)

## A common routing task

The archived local test contained 80 English and 20 Persian prompts across five intents. The bilingual cue table was developed on a previous 60 prompts. It routed 69 of these 100 without a model call. A hybrid calls the same Qwen model on the remaining 31. The remote script received the questions, choices, fixed cues, instructions and settings. A local process reconstructed the responses and compared them with the stored key after the run. These authored prompts are reused for portability. This experiment does not measure scientific reasoning, medical safety or public deployment latency.

| Platform and policy | Exact / 100 | Correct refusals / 20 | False refusals / 80 | Model calls | Mean ms | p95 ms |
|---|---:|---:|---:|---:|---:|---:|
| Laptop, 3B | 69 | 20 | 18 | 100 | 537 | 841 |
| Laptop, cues + 3B | 81 | 16 | 7 | 31 | 171 | 726 |
| Hosted CPU, 3B | 64 | 20 | 22 | 100 | 748 | 1,193 |
| Hosted CPU, cues + 3B | 81 | 16 | 8 | 31 | 240 | 1,056 |
| Hosted CPU, 7B | 72 | 20 | 1 | 100 | 1,652 | 2,586 |
| Hosted CPU, cues + 7B | 79 | 16 | 0 | 31 | 524 | 2,328 |

The laptop hybrid corrected 16 prompts and lost seven against hosted 7B alone (paired exact two-sided p = 0.093). Against hosted hybrid 7B, four improved and two worsened (p = 0.688). On the hosted 3B run, cues corrected 24 and lost seven (p = 0.0033). Tests are descriptive and unadjusted for multiple comparisons. The apparent advantage over 7B is inconclusive.

The 9.68-fold ratio of observed mean times, 1,652.5 / 170.6, compares different machines, model sizes and call counts. Both were CPU routing runs. The hosted workflow used four logical CPUs with Ollama 0.34.4, no reported VRAM, and about 2.05 GB versus 4.88 GB of loaded model memory. Startup was about 6.0 s and 15.2 s respectively, excluded from warm timings. Hosted hybrid measurements assign zero inference time to precomputed cue matches. Local times include cue evaluation. Setup retries, downloads and end-user network overhead are outside the table. No commercial LLM API was called and these numbers do not compare with ChatGPT, Claude, Gemini or AWS inference.

## New browser routing

The public JavaScript router is a separate system. A wrapper preserves the prior engine and adds explicit numerical intents, privacy and out-of-scope cues in two languages. The old 40-prompt panel rose from 36 to 40 correct routes. The next 60 went from 40 in the previous engine to 43 with the first wrapper and 58 after refinement. Both panels are development data. An ambiguous privacy or authorization request should still be stopped.

On a separate set of **60 newly written prompts**, the previous version routed 47 and the current one routed 50 correctly. The three-question difference is too small to establish a general advantage. The [end-to-end check](v5_answers.md) assessed case selection, source values, refusal behavior and review state. The largest remaining gap was understanding a local grid request, with six of twelve correct. The public interface also offers explicit tool buttons.

Use `python scripts/v5_routing.py` to reconstruct the CPU comparison from the recorded responses. Run `python scripts/v5_route_check.py` and `python scripts/v5_unseen.py` after building the site to replay both browser versions. No network or generation is required for these checks.
