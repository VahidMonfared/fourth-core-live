# Fourth Core 12 | Keep “maybe” in a yes/no decision

[Interactive calibration](https://vahidmonfared.github.io/fourth-core-live/v12.html) · [Student explorer](https://vahidmonfared.github.io/fourth-core-live/student12.html) · [Spatial agent](https://vahidmonfared.github.io/fourth-core-live/#question) · [Reproduction](v12_run.md) · [Previous study](v11_results.md)

**The useful change was a small decision layer.** The original reader missed half the negative answers on 472 BioASQ questions. A rule that kept the “maybe” score as an input identified 98 of 116 negatives, up from 58. It also got six more questions right overall. The tradeoff is lower precision for negative calls. A separate, deliberately constrained PubMedQA experiment produced no accuracy gain.

## 1. A score most binary decoders discard

A usual decoder uses r = N/(Y + N), ignoring the size of the third probability m. Two readings with identical r can represent very different degrees of ambiguity. Our trained logistic regressor uses logit(r), its absolute value, r and log(m/√(YN)). It fits four coefficients and an intercept. It uses no additional LLM call. The underlying [Fiorillo](https://huggingface.co/johanneli/fiorillo-v0.5) reader remained frozen. Its earlier measured GPU inference costs still apply. The decision head cannot answer questions by itself.

We ran 1,200 fold fits on 500 different BioASQ 11b questions across four feature groups and six penalties. The chosen head used scores alone. We set the primary cutoff (.30) using out-of-fold predictions to favor both ordinary and balanced accuracy subject to a minimum development recall for “no”. The confidence gate studied later is separate. [Training and review policy](v12_balance.md) · [Fitted coefficients](v12_balance_fit.json) · [Full table](v12_balance.json) · [Publication figure](v12_calibration.pdf)

| Fixed policy on 472 | Correct | Accuracy | No recall | No precision | Balanced accuracy | Macro F1 |
|---|---:|---:|---:|---:|---:|---:|
| Raw .50 | 409 | 86.65% | 50.00% | 92.06% | 74.30% | .783 |
| Raw .16 | 407 | 86.23% | 84.48% | 67.59% | 85.64% | .828 |
| **Calibrated .30** | **415** | **87.92%** | **84.48%** | **71.53%** | **86.76%** | **.846** |
| Calibrated .50, secondary | 426 | 90.25% | 76.72% | 82.41% | 85.69% | .865 |

All answers count. The new primary rule made eight corrections with no losses relative to the previous high-recall rule, raw .16 (exact paired p = .00781, Holm-adjusted p = .01563 over the two planned contrasts). Against raw .50, there were 40 gains and 34 losses (p = .561). These two comparisons answer different questions. The best observed secondary accuracy is not the prespecified primary result. The secondary policy missed nine more negative cases than the primary. The binary Brier score dropped from .09273 to .07479, and log loss from .3040 to .2589.

### Generalization and review

The same frozen head was replayed on the older 180-question panel. Primary accuracy rose from 165/180 to 168/180 (93.33%) versus raw .16, with 38/42 negatives recovered in both and precision up from 77.55% to 82.61%. All three changes corrected earlier errors (grouped p = .25). The original .50 rule got 161/180. Six internally overlapping records were removed for a sensitivity analysis, yielding 163/174 versus 160/174 at raw .16. The smaller panel is a subset of the 180. Do not add them. Both evaluation panels were studied previously. They share an archive, and the supplied snippets can be highly informative. This is an exploratory, same-source check. [Transfer design](v12_echo.md) · [Transfer results](v12_echo.json)

At a fixed review budget of 139/472, keep the original .50 calls unchanged. Ranking by calibrated risk placed 51 of 63 mistakes in the queue, versus 48 using confidence (paired p = .453). The 333 retained cases were 96.4% correct (321/333) instead of 95.5% (318/333). Coverage for actual “no” cases improved from 30.17% to 50.00%. No reviewer fixed any answers in this experiment. No unsupported general guarantee follows from this conditional accuracy.

### Why the rule changes its mind

At fixed r, increasing m always decreases the probability of “no” in this fitted head. At fixed m, increasing r always increases it. These are analytic checks on the learned function. The [exact two-input SHAP study](v12_shap.md) combined 472 readings with 500 empirical background rows. Mean absolute changes were 33.33 and 6.10 percentage points for r and m respectively. Moving m by one percentage point in either direction preserved 460/472 primary decisions. This explains the last step and leaves the reader's internal interpretation of the abstract unresolved. [Attribution data](v12_shap.json)

## 2. Does the evidence actually answer the claim?

We also built a local verifier for a different task. Supply an English claim and one abstract. A frozen quantized DeBERTa reader examines three views. A small supervised layer estimates u, the chance of insufficient evidence. A second estimates v, the chance of support conditional on sufficient evidence. Choose the largest of (1 − u)v, (1 − u)(1 − v), and u. Selecting shorter passages can lose context. We display the underlying claim, allow comparison with the full abstract and require confirmation in the [desktop demonstration](v12_desktop.md).

We trained the two heads using 492 SciFact training pairs grouped into 307 articles, with 1,350 fold fits across the full model and two ablations. The predictions for all three panels were sealed before the evaluation references were opened. The earlier panels had been scored in prior versions. A new [HealthVer holdout](v12_holdout.md) retained only 74 unused claim–abstract pairs across 22 linked groups. It is small and shares a source with the earlier HealthVer analysis. [Protocol](v12_nli.md) · [Comparison figure](v12_verifier.pdf) · [Full results](v12_nli.json)

| Panel | Reference | Primary | Macro F1 | Missing evidence found | False referrals |
|---|---:|---:|---:|---:|---:|
| SciFact, 276 | 185 | 189 (68.5%) | .636 | 88/110 | 31/166 |
| HealthVer, 180 | 86 | 81 (45.0%) | .379 | 50/60 | 77/120 |
| HealthVer, 74 unused pairs | 38 | 38 (51.4%) | .479 | 23/29 | 22/45 |

The first two references are the previous learned lexical correction. The final reference is whole-abstract NLI. All paired 95% cluster bootstrap intervals for accuracy change included zero. On the holdout, the new reader caught 15 more insufficient cases than the whole view but flagged 21 additional answerable pairs incorrectly. The highest single-view result there was 44/74 with the best matching sentence. There is no demonstrated accuracy gain across sources. A gate trained on one source can over-refer cases in another.

The two-sentence-only trained head scored **192/276** on SciFact, 85/180 on HealthVer and 39/74 on its holdout. Removing lexical coverage from the primary scored 177, 81 and 40 respectively. Full-abstract truncation affected 31, 11 and 3 cases. All remained in the denominator. The first 12 two-sentence reruns reproduced each stored logit exactly. Same-machine replays are not independent training replications.

### A follow-up on domain shift

After observing the poor transfer, we refitted the missing-evidence step on 1,200 screened HealthVer training pairs from 149 documents. The support model stayed fixed. Accuracy increased from 81 to 88/180 and from 38 to 40/74. Macro F1 increased from .379 to .443 and from .479 to .543. Missing-evidence precision improved, but recall fell from 83.3% to 46.7% and from 79.3% to 51.7%. Neither grouped comparison is significant (p = .483 and .847). Both panels were familiar at this point. We keep the initial protocol and report this as a separate tradeoff. [Adaptation screen and formula](v12_domain.md) · [Full counts](v12_domain.json)

### Paying only for additional views that matter

We simulated using the two-sentence head first. If its top score reached .80, we skipped the single sentence and whole abstract. This kept the three-view **labels** on all 530 pairs and reduced calls from 1,590 to 1,098 (−30.94%). The corresponding recorded times sum to 362.55 versus 575.01 seconds. These times exclude setup and are based on logged calls. The gate can return different probabilities. Keeping the same answers also keeps the same errors. [Timing receipts](v12_nli_seal.json)

**Measured replay.** We then ran both paths on every one of the 74 holdout pairs. We randomized which path ran first, with 37 pairs per order. The local CPU model was already loaded. Both paths include sentence selection, tokenization, inference and head calculations. The fast path actually skipped calls. All 74 final labels matched between paths and with the earlier stored decisions. Exactly 38 of those labels were correct. This is a timing comparison on one laptop, with no guarantee of preserving labels on unseen inputs. [Live receipt](v12_livegate.json)

| Warm CPU replay on 74 pairs | Calls | Total | Median per pair | P95 per pair |
|---|---:|---:|---:|---:|
| All three views | 222 | 87.40 s | 1,206 ms | 1,848 ms |
| Early exit | 146 | 51.70 s | 374 ms | 1,739 ms |

The gated path used 40.85% less total time and was faster on 56/74 pairs. It is an optional test route. The desktop keeps all three views for explanation. Energy savings cannot be inferred from CPU time alone.

## 3. How much can the decision be compressed?

The [depth-three student](v12_student.md) was trained on 500 development probability triples to imitate the prior PubMedQA teacher. The student requires a single full reader score. The teacher combines three scores by maximizing F × √B ÷ ∜Q and tripling the “maybe” term. The student agreed with the teacher on 442/500 (88.4%). Its reference accuracy is pending the full GPU study. A student can copy a teacher's mistakes.

Storing two coordinates with two bits each changed 39/500 student choices with equal bins. Aligning the bins to two split thresholds kept every test label with no fallback needed on these inputs. Cases near the remaining diagonal boundary may still require exact refinement. Four bits describe two score coordinates before headers. If only a final class is needed, two bits already suffice. These measurements concern decision transport, not LLM weight size or end-to-end speed. [Proof and six precision levels](v12_precision.md) · [Interactive example](https://vahidmonfared.github.io/fourth-core-live/student12.html#compression)

## 4. PubMedQA and the limits of the comparison

[Follow-up investigation](v12_followup.md) · [Target and review simulator](https://vahidmonfared.github.io/fourth-core-live/v12.html#limits)

All 500 official cases counted. The earlier rule remains at **404/500, 80.8%** (95% Wilson interval 77.1–84.0%). We added a frozen, quantized [BioDecision Q6_K](https://huggingface.co/prithivMLmods/biodecision-v2-4b-GGUF/tree/7508127c3d3dbee41053051ff65bc2589a0ab725) reader. Its [source model](https://huggingface.co/lighteternal/biodecision-v2-4b) was fine-tuned upstream on material including PubMedQA. The local reader saw only a question and its supplied evidence. It saw no answer key, external retrieval or conclusion. The laptop switched to battery. The complete first 22 ten-question batches determined the budget before grading. We registered a separate, full-coverage fallback experiment after this interruption. Only the first 220 answers had a new reading, and the other 280 retained the earlier output.

| Experiment | Correct / 500 | Correct in prefix / 220 | Macro F1 | Log loss |
|---|---:|---:|---:|---:|
| Prior | 404 | 184 | .659 | .6097 |
| One-read log pool, primary | 399 | 179 | .609 | .6004 |
| Replace in prefix | 399 | 179 | .601 | .6402 |
| Change yes/no direction only | 401 | 181 | .655 | .6017 |
| Simulated confidence gate | 399 | 179 | .609 | .6044 |

The pool improved log loss but recovered just five errors at the cost of ten newly wrong answers (two-sided paired p = .302). Correctly identified “maybe” cases fell from 11/55 to 5/55. The gate reproduced the same predicted labels with 67 of the 220 extra calls. Their recorded times sum to 107.53 seconds and GPU-board energy to 0.976 Wh, versus 363.09 seconds and 3.242 Wh for all 220. These are a simulation and a measured increment respectively. They exclude the baseline, model loading and other laptop components. The maximum sampled GPU temperature for those calls was 70 °C. No paid API was used. [Budget design](v12_budget.md) · [Hardware receipt](v12_budget_seal.json) · [All results](v12_budget.json)

The [three-rotation study](v12_plan.md), later BioASQ panel and HealthFC remain incomplete. Staging is not an evaluation. The older [82.0% GPT-4 Medprompt](https://arxiv.org/pdf/2311.16452#page=12) comparison needs seven net correct answers to exceed numerically and 21 to reach 85%. The [Medmarks release](https://sophont.med/blog/medmarks-fall-2026/) lists a higher 87.20% aggregate. There is no comparable paired run here establishing international superiority, lower energy than cloud inference, or a lower hallucination rate for a generative assistant. [Comparison audit](v12_landscape.md)

The new measurements concern decisions on supplied literature. The browser's spatial evidence agent, its earlier MCP tools and its own routing evaluations remain separate. No patient-level clinical utility was measured.
