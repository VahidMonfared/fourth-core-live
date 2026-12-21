# Fourth Core • What made the biomedical reader better?

[Explore the evidence](https://vahidmonfared.github.io/fourth-core-live/v13.html#memory) · [Compare review policies](https://vahidmonfared.github.io/fourth-core-live/v13.html#review13) · [Paired figure](v13_memory.pdf) · [Reproduction guide](v13_run.md) · [راهنمای فارسی](v13_fa.md)

**The secondary rule answered 412 of 500 PubMedQA questions correctly (82.4%).** The primary rule answered 405 and the earlier V9 reader answered 404. The clearest gain was on negative answers. The new rule correctly identified 152 of 169, up from 142. It also lost two of the 11 correct “maybe” answers. This is a research benchmark of evidence reading. Patient care, live conversations and spatial predictions have separate endpoints.

## The research question

Can a local reader learn when its component models are likely to make the same mistake, even when a fixed mixture of their scores has reached a ceiling? Then, can it avoid paying for repeated model calls when they would leave the answer unchanged?

The [official task](https://aclanthology.org/D19-1259/) supplies a question and abstract context, withholds the conclusion and asks for yes, no or maybe. We counted every official test ID. No study answer was obtained by looking up a publication ID. The same benchmark has informed many attempts. Earlier model training may include related material. The project used 500 development examples for selection and correction. This assessment remains exploratory. In particular, the [BioDecision publisher](https://huggingface.co/lighteternal/biodecision-v2-4b) used PubMedQA material. Nothing in this setup establishes an uncontaminated zero-shot result.

## Why more weight searches could not get us to 85%

A [diagnostic calculation](v13_bound.md) deliberately used the references **after** forecasts were sealed. Even if an oracle were allowed to choose the best global geometric mixing weight for V9 and the three-order reader, that family topped out at 408. Giving it two unrestricted class offsets raised the ceiling to 413. Neither reaches the 425 needed for 85%. These limits apply only to the stated families. They are unrelated to a universal limit on PubMedQA.

A second diagnostic examined 18 earlier alternatives. For 52 questions none of the 18 even proposed the correct class. Of these, 37 were “maybe”. Picking a different member of this set cannot recover those 37. This is why we tested condition-sensitive reading and a local correction.

## The change in the algorithm

1. Compute class log scores from Fiorillo with context (F), BioGPT with context (B) and Fiorillo reading just the question (Q). The V9 formula is **L = F + B/2 − Q/4 + (0, 0, log 3)** in yes, no, maybe order. Subtracting part of Q counters the model's answer preference before reading the evidence.
2. Score the same evidence with BioDecision using three orders of the answer options. Map the letters back to classes before taking the mean log score H. Compute **p = softmax((L + H)/2)**.
3. Represent each example by four triples of probabilities, one each for F, B, V9 and BioDecision. Take square roots and scale by one half. A dot product now gives the average distribution overlap across the four views.
4. On the 500 development records store each key and its error vector **e = one-hot(reference) − p**. For a new question find the 64 closest score patterns. Compute **corrected = normalize(max(0.00001, p + mean(e)))** over those neighbors. The maximum acts separately on each component.
5. Pick the largest corrected score. Use the separate confidence and review rules below when a person can check uncertain evidence. No reviewed case earns automatic credit.

The [selection design](v13_memory.md) used 484 development configurations with repeated held-out folds. The secondary uses the lowest development log loss. The primary applies class safeguards and uses 32 neighbors in a hidden-state representation. The approach builds on [nearest-neighbor language modeling](https://arxiv.org/abs/1911.00172). The application-specific idea is to retrieve **which way the model was wrong** from similar score patterns. It requires no test-answer search or new language-model fine-tuning.

## What the international comparison supports

| Method | Correct of 500 | Accuracy | Macro F1 | Balanced accuracy |
|---|---:|---:|---:|---:|
| V9 | 404 | 80.8% | .6590 | 64.99% |
| Primary retrieval | 405 | 81.0% | .6607 | 65.26% |
| Geometric control | 407 | 81.4% | .5938 | 61.60% |
| Secondary retrieval | **412** | **82.4%** | .6605 | **65.75%** |
| Highest per metric among ten archived readers | 408 | 81.6% | .6386 | 64.44% |

The last row combines maxima that may come from different readers. The secondary exceeded all ten individual runs on each displayed metric. [Their study](https://arxiv.org/abs/2611.00460) and the [paired analysis](v13_matched.md) describe the archived comparison. The ten-reader vote got 409. The secondary gained 17 and lost 9 against V9 (exact paired p = .169). It gained 24 and lost 20 against Qwen 3.7 Plus (p = .652). The 95% Wilson interval for 412/500 is 78.82–85.49%. It does not adjust for repeated experimentation.

In 100,000 stratified paired bootstrap draws, the secondary was first alone on accuracy in 65.6%. Four of 72 exploratory contrasts passed a Holm correction. They were accuracy against GPT-OSS 20B and DeepSeek V4 Pro, and macro F1 against Llama 3.1 8B and GPT-5.6 Luna. This correction covers only that family of tests.

The [official table](https://pubmedqa.github.io/) lists [GPT-4 Medprompt](https://arxiv.org/abs/2311.16452) at 82.0%, two answers below 412 on a 500-question scale. We lack its item predictions. [Medmarks](https://sophont.med/blog/medmarks-fall-2026/) reports 87.20% for Claude Opus 5.5 (high) under another evaluation protocol. We did not reproduce either service. The secondary is 13 correct answers short of 85% and 38 short of 90%. A world record or reliable lead over the nearest readers has not been demonstrated.

## What failed and what to retain

| Experiment | Correct of 500 | Interpretation |
|---|---:|---|
| [Primary clause contrast](v13_clauses_results.json) | 403 | Contradictory sentences can describe different targets. |
| [Primary cue model](v13_cues_results.json) | 404 | Text cues alone did not raise the count. |
| [Primary rotation model](v13_rotations_results.json) | 402 | A changed option order is weak evidence of a genuinely mixed result. |
| [Primary kernel variant](v13_kernel.json) | 405 | More complex similarity did not match the 64-neighbor secondary. |
| [Conditional probe adaptation](v13_adapt.json) | 404 | Separating mixed and insufficient evidence did not improve the primary count. |
| [Learned switching](v13_gain.json) | 401 | Estimating the value of a change introduced a net loss against V9. |
| [Joint adjustment](v13_joint.json) | 408 | It fixed one and lost five against the 412 policy. |
| Joint with protected “maybe” | 410 | The exploratory safeguard reached macro F1 .6625 and balanced accuracy 65.76%. |

The [GPU probe](v13_conditional.md) ran on the 500 development and 500 test examples. One ten-question test batch failed an elapsed-time consistency check before sealing. We reran from the last valid checkpoint with the same code and parameters. The reported costs include the sealed work only. In the primary [joint rule](v13_joint.md), four answers were promoted to “maybe”. One corrected a mistake and three displaced correct binary answers. Both changes away from “maybe” lost a correct answer. Protecting the existing “maybe” answers recovered those two, at the cost of an extra probe. We retained the earlier 412-answer reader.

The secondary worsened log loss despite higher accuracy. A [post hoc half-count](v13_smooth.md) applied **q = (64p + 0.5)/65.5** componentwise to the corrected probabilities. It reduced log loss from .659 to .564, removed six cases assigning less than .001 to the correct class and changed no winner. This is useful for displaying uncertainty. A fresh calibration study is still needed.

## What happens when a person has time for 100 cases?

[View all seven queues and the tradeoff by error type](v13_review.pdf)

In a [simulation](v13_review.md), smallest-gap review sent 37 of 88 errors and 63 correct answers to review. The remaining 400 had 349 correct answers (87.25%). The system missed all 33 retained “maybe” cases. Even 98 correct answers out of 100 after 80% referral says little about the full set. There were no human corrections. The [second review experiment](v13_triage.md) counts an unreferred mistake on a “maybe” item twice as an illustrative cost.

At that fixed budget the main alternative left 32 missed “maybe” answers but 54 total errors. The gap rule left 33 and 51. The new priority missed its target. Outcomes varied across budgets. For instance, at 40% review, the alternative left 15 missed “maybe” and 24 total errors, versus 16 and 26. Those are descriptive sensitivities. We kept the original queue as the demo default. One earlier control was useful. Routing the same answers by the V9 gap left 51 total errors but only 30 missed “maybe” cases. This exchanges three ambiguous mistakes for three other mistakes with unchanged answer coverage. It is a descriptive finding.

## Deployment evidence

* **Storage.** The 500 × 15 number correction arrays take 60,000 bytes at 64 bits. At 32 bits the arrays use 30,000 bytes and reproduce all 500 decisions. At 8 bits they take 7,500 bytes and preserve 499 decisions with 411 correct. Model weights, indices, runtime and working memory are separate.
* **Sensitivity.** Deleting one development entry at a time changed only 88 of 250,000 decisions across seven questions. No removal was retained. Holding retrieval and all parameters fixed, a margin greater than 2/64 protects the winner from a single corrected development label. [493 of 500](v13_stability.md) met this sufficient condition. An unchanged answer may be wrong.
* **Earlier V9 continuation.** Reusing the first reader, the [measured second and third stages](v13_tail.md) fell from 1,000 to 467 calls. All 500 final decisions matched. Elapsed time went from 184.09 to 164.91 seconds and measured board energy from 2.326 to 1.762 Wh. This excludes the common first stage.
* **Measured full-panel retrieval gate.** The [fresh local GPU run](v13_guard_live.md) used 526 BioDecision calls. After the first order 487 questions exited and 13 needed two more calls. All decisions matched the full reader. Only 223 probability vectors matched the earlier replay exactly. The fresh path ran entirely on AC power. Only 1,280 of the older 1,500 calls did. The raw cross-run energy difference is confounded. See the paired trial below.
* **Distillation.** The [small V12 tree](v12_student.md) reached 442/500 agreement with its teacher but only 387/500 correct against the reference. It still needs the first reader. An explanation for a model's decision is distinct from a biological mechanism.

### Storage and confidence are separate experiments

[Figure with rounding bounds and calibration intervals](v13_edge.pdf) · [Packed files](v13_pack.md) · [Exact bootstrap weights](v13_bag.md) · [Probability analysis](v13_confidence.md)

The 12/12-bit primary correction file took 11,258 bytes including the header. It reproduced all 500 decisions and certified 499 using a bound on rounding. A secondary 12/8-bit file took **10,508 bytes** and preserved every answer, with 497 certified. With 16-bit keys and 12-bit residuals, 14,258 bytes sufficed to certify all 500. Two neighbor sets changed under this encoding. Bounding the combined error can establish decision stability even when the retrieved set changes. These bounds hold with the original query, probabilities, width and specified quantizers fixed.

The confidence experiment analytically averaged the contribution of development entries under bootstrap resampling at three neighborhood sizes. We used the proposed probability vector when it agreed with the original winner and kept the original vector on one disagreement. Every decision stayed fixed. Mean log loss moved from .6590 raw to .5640 with a half-count and .5539 after the final change. For the last step, 20,000 paired bootstrap draws gave an interval for the difference of −.0181 to −.0028. Of 500 individual losses, 221 improved and 278 worsened. The benefit came from larger gains on fewer items. The Brier difference interval included zero. Ten-bin calibration error fell from .0721 raw to .0552. We designed this last step after observing aggregate outcomes. It requires fresh evaluation.

### A same-power comparison

Both routes ran in the same warmed server session on 100 randomly selected inputs with AC connected. Twenty blocks of five were paired. Ten started with the full reader and ten with the gate. The gated path made 104 BioDecision calls versus 300. **Every decision agreed.** This measures agreement with the full route on the same subset, without assigning any extra correct answers.

| Measurement | Full | Gate | Decrease | Paired 95% interval |
|---|---:|---:|---:|---:|
| GPU energy in requests | 2.422 Wh | 0.837 Wh | 65.45% | 63.50–66.92% |
| Elapsed time in requests | 105.14 s | 36.15 s | 65.61% | 63.85–67.17% |
| GPU energy in batch windows | 4.405 Wh | 1.584 Wh | 64.05% | 58.81–69.00% |
| Elapsed time in batch windows | 319.19 s | 115.11 s | 63.94% | 55.81–71.35% |

Request energy was lower for the gate in 20 of 20 blocks. It fell 65.56% when the full reader ran first and 65.33% with reversed order. The broader window includes in-batch cooling. Only 19 of 20 blocks were faster in that window. Peak recorded request temperature was 79 °C. There were no invalid answers or missing options. Confidence intervals resample pairs within order strata with 20,000 draws. No estimate includes the other cached readers, whole-laptop power, CPU work, startup or between-batch waits. The trial measures one computer and a shared cache. It cannot establish savings versus GPT-4 or any cloud API.

[Measurement details](v13_crossover.md) · [All 20 block pairs](v13_crossover.json) · [Interactive power trial](https://vahidmonfared.github.io/fourth-core-live/v13.html#paired-power)

## Other data sources

**[BioASQ](v13_external.md).** With supplied snippets on the screened 152-question panel, the two-reader rule reached 142/152 (93.42%) with macro F1 .9221. Compared with unadapted Fiorillo at .50 it fixed 12 errors and lost none. Against BioDecision alone (141) it fixed two and lost one. The prespecified calibration comparison was 137 versus 136. The .16 rule identified 47 of 50 negative answers, versus 41 for the pool. Neither the task nor the 152 examples match the three-way benchmark.

The [hardware run](v13_savings_live.md) invoked BioDecision on 56 of 152 and preserved all 152 final answers. Only one of 56 recalculated probability triples matched exactly. With the same first-reader cost added, the request ledger went from 214.90 to 144.16 seconds and 3.400 to 2.214 Wh (34.88% lower board energy). The separate ledger including cooling went from 370.99 to 202.74 seconds and 4.284 to 2.674 Wh. These are local measurements, with no cloud bill or remote service energy comparison.
**[Four BioASQ 13b batches](v13_batches.md).** We ran all 82 yes/no questions using the supplied post-competition snippets. The prespecified double-reader, three-view rule scored 75/82. Both readers with just the head of the text scored 76. One gain and two losses gave an exact paired p of 1. The highest descriptive result came from BioDecision alone across the original, ranked and reverse orders. It scored 77/82 (93.90%), identifying 54 of 54 yes and 23 of 28 no, with pooled macro F1 .9289.

| Reader | Batch 1 | Batch 2 | Batch 3 | Batch 4 | Unweighted mean macro F1 |
|---|---:|---:|---:|---:|---:|
| Both readers, three views, primary | .9244 | .7984 | .9454 | .9097 | .8945 |
| BioDecision, three views | .9244 | .9377 | .9454 | .9097 | .9293 |
| DMIS-KU-1 | .9328 | .9377 | .9394 | .8595 | .9174 |
| DMIS-KU-2 | 1.0000 | 1.0000 | .9394 | .9023 | .9604 |
| DMIS-KU-3 | .9328 | .9328 | .8854 | .9532 | .9261 |
| DMIS-KU-4 | .8132 | .8786 | .9394 | .9487 | .8950 |
| DMIS-KU-5 | .9328 | .9377 | .8854 | .9097 | .9164 |

Historical values come from [Kim et al., Table 3](https://ceur-ws.org/Vol-4038/paper_25.pdf#page=6). The local secondary mean was numerically higher than four historical means but lower than .9604. No competition ranking follows. Snippets may have been enriched after the challenge. Sixty-six questions overlap the 152-question analysis, and 16 were restored after its overlap screening. [All nine policies](v13_batches.json) include the weaker outcomes.

**[HealthFC](v13_temporal.md).** A supervised calibration layer trained on 472 earlier claims improved the raw pool from 110/236 to 208/236 on later claims from 206 separate articles. The 41.53-point gain had a 95% article-bootstrap interval of 33.75–49.13 points. Insufficient-evidence hits rose from 28 to 137 while negative hits fell from 39 to 28. The single calibrated BioDecision reader scored 209. These are later claims from the same source with supplied evidence. All 708 were previously examined. This is retrospective adaptation to a different label definition.

## What the demo actually does

[Ask in English or Persian](https://vahidmonfared.github.io/fourth-core-live/v13.html#ask-results). Use “Compare V13 with Qwen 3.7 Plus.” or “دقت V13 چقدر شد؟”. The browser reads aggregate files, checks counts and selects a response using explicit rules. The [earlier V9 tool test](v13_analyst.md) obtained 69/72 exact routes and numeric payloads on the third AI-authored panel, before repairs. Replays after repair passed 180/180. Those counts do not cover the new study-specific questions, open-ended generation, clinical accuracy or independent human review.

The [new V13 results router](v13_probes.md) was checked separately using three more AI-authored panels of 48 questions each. First-use routing and citation scores were 38/48, 37/48 and 44/48 following successive revisions. On the last panel the router declined seven of eight unsupported questions. The released code reproduces all 144 expected routes after error review. This is a regression test on known questions. No independent assessment of unrestricted factuality is available.

The [spatial demo](https://vahidmonfared.github.io/fourth-core-live/#question) has its own tissue evidence and optional local model. The biomedical readers run separately on local hardware. Hosted pages still require web requests. Never submit identifying data. The [offline build](v13_run.md) blocks network requests from the results page. Full reproduction requires separate access to licensed data, model files and run caches. A meaningful next test would freeze the pipeline, enroll fresh documents after a specified date, blind independent reviewers to the predictions and compare identical inputs under equal resource budgets.
