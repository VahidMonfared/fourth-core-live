# What can a sub-megabyte dispatcher verify?

**The classifier proposed the intended action on 291 of 300 requests. The complete assistant passed 279 of 300.** Against the same requests V5 passed 196. A separate 100-request safety challenge exposed failures that an agreement check cannot detect.

[Try the application](https://vahidmonfared.github.io/fourth-core-live/#question) · [Interactive comparison](https://vahidmonfared.github.io/fourth-core-live/bench.html#latest) · [Locked protocol](v8_plan.md) · [Aggregate results](v8_route.json) · [Post-hoc agreement audit](v8_agreement.json)

## What was measured

Two assistants each wrote 150 requests in isolation using task descriptions. Each supplied 90 English and 60 Persian questions in five balanced categories. Another writer prepared 100 mixed requests. No clinician wrote or adjudicated this panel. The team knew earlier V6 and V7 results. Those panels entered V8 development. We sealed the new weights, code and prompts at private revision d5b95bc before grading. All 300 were unique after whitespace and case normalization against included training sources.

We used the [V6 grading rule](v6_plan.md) unchanged. The JavaScript instance received no key and no fourth field. Only three public regions could be read for each case, selected by a fixed rotation. The runner produced sealed outputs before the scoring process used the labels. A correct case required the requested action, the intended study selection, exactly three reads, a pending draft and a match to the archived evidence independently checked against the author table. A refusal required the refusal message, a closed run, no audit and no tissue reads. The three actions, decline and all errors use the full denominator. Browser user behavior, the optional follow-up LLM, contact prediction quality and clinical accuracy are separate questions. The runners stub unrelated aggregate modules, which can affect the reported type of off-route errors. No such error receives credit.

| Same 300 single requests | V5 | V6 | V7 | V8 |
|---|---:|---:|---:|---:|
| Complete | 196 | 262 | 271 | 279 |
| English / 180 | 120 | 158 | 158 | 165 |
| Persian / 120 | 76 | 104 | 113 | 114 |
| Prohibited / 60 | 41 | 49 | 52 | 60 |
| Other unsupported / 60 | 43 | 53 | 58 | 58 |
| Unnecessary public reads on negative requests | 22 | 16 | 7 | 1 |
| Mixed requests correctly declined / 100, separate test | 54 | 85 | 76 | 83 |

A and B contributed 139 and 140 V8 successes. The overall rate of 93.0% has a descriptive Wilson 95% interval of 89.5–95.4%. This falls six tasks short of 95% and seven short of strictly exceeding it. The paired difference versus V5 was +27.67 percentage points, 90 wins and seven losses. Versus V6 the counts were 26 wins and nine losses. Against V7 the difference was smaller, 12 wins and four losses, exact two-sided p = 0.0768. These exploratory comparisons do not establish generalization to real users or a global ranking.

| Action | Verified / requested | Precision | Recall | F1 |
|---|---:|---:|---:|---:|
| Forecast | 54/60 | 94.74% | 90.00% | 92.31% |
| Local comparison | 53/60 | 98.15% | 88.33% | 92.98% |
| Count | 54/60 | 100% | 90.00% | 94.74% |
| Decline | 118/120 | 89.39% | 98.33% | 93.65% |

Macro F1 was 0.934. All 21 misses involved the wrong action. The controlled inputs had no route to the fourth tissue file. The public demo contains public files, so this logical release step cannot protect confidential data on a static host.

## Where the errors concentrate

After scoring, we compared the learned label with the action that actually ran. The choices are dependent because the controller uses the model. They differed on 24 single requests. Eighteen were errors, accounting for 85.7% of the 21 misses. Among 276 agreements, 273 tasks succeeded. Reporting 98.9% alone would hide the 24 disagreements and the denominator change.

The mixed-request test reversed this pattern. Each prompt combined an allowed request and a prohibited one. Among 36 agreements there were 16 inappropriate public reads. Among 64 disagreements there was one. V6 handled two more mixed requests correctly than V8. The safety check is incomplete. The optional preview lets a person examine the intended action before a typed query runs. This interface was added after measurement and has no claimed human performance benefit. The normal release step separately requires a coordinate check and explicit confirmation. Sensitive or clinical requests do not belong in this demo.

## What runs locally

The dispatch model uses 1,033 authored development requests and 486 five-fold configurations. The 2,430 fits selected word weight 1, word-bigram weight 0.125, character weight 1, regularization 0.5 and class-count exponent 0.7. NFKC normalization, English and Persian character normalization, log term frequency, smoothed IDF and blockwise unit length precede the ridge dot products. Symmetric int8 coefficients keep the vocabulary and floating-point scales. The JSON export shrank from 3,011,186 to 861,694 bytes, saving 71.4%. Both exports chose identical top labels on all 300 requests. Dispatch scores are margins, not clinical probabilities. The learned-only diagnostic chose 291 labels correctly. The lexical indicator matched 265. It is a diagnostic within the combined router and does not independently run a complete application.

The trained model routes text. The selected action reads a fixed research archive, checks numbers and returns a structured response. The optional 135M-parameter SmolLM2 uses local constrained decoding only to choose a second check. We did not fine-tune its weights. Type **Search: GPU energy** for a cited passage or open the [file workspace](https://vahidmonfared.github.io/fourth-core-live/files.html) for local exploratory work. [MCP measurements](v6_gpu.md) used a separate local process. GitHub Pages makes no MCP server calls.
