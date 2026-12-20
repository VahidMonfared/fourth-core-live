# Fourth Core · Can an agent show when the evidence runs out?

[Review a live case](https://vahidmonfared.github.io/fourth-core-live/?case=review) · [Compare cohorts](https://vahidmonfared.github.io/fourth-core-live/validation.html) · [Check answers](https://vahidmonfared.github.io/fourth-core-live/validation.html#quality) · [Measure systems trade-offs](https://vahidmonfared.github.io/fourth-core-live/validation.html#systems)

**A visible measurement can be correct even when a prediction fails.** The browser reconstructed the checked evidence in 2,940 colorectal audits without a numerical discrepancy above tolerance. In those same cases, 163 issued forecasts disagreed with the hidden observation. The software surfaced every contradiction after simulated confirmation. [Inspect the independent checks](v5_answers.md).

## Research question

Given only the cell locations and author-assigned cell classes from previous fields of the same tissue sample, which spatial relationships will have enough evidence to check in an unseen region, and which direction will they take? How should a research assistant expose uncertainty when a reviewer can check only eight claims?

This is a 2D spatial imaging analysis using public, annotated cell centers. It does not classify raw slides, reconstruct a 3D tumor or measure causal signaling. It uses no survival or treatment label. Published [localization and sampling studies](v5_context.md) address related questions with other inputs. We found no equivalent international leaderboard for this exact task. The proposed contribution is an auditable evaluation of support, direction, review budget and release behavior together. Priority and clinical usefulness remain unestablished.

## How a forecast is made

1. Use five common cell groups, giving 15 pairs including like-with-like. Retain other cells as neighbors. At ten directed nearest neighbors per cell, compare observed links O with the expectation E under random reassignment of the existing labels. A target is checkable when E ≥ 5 and O differs from E.
2. Compute log₂((O + 0.5) / (E + 0.5)) in visible regions only. Add the five- and twenty-neighbor versions, a local 4 × 4 background check, cell composition, pair identity, evidence strength, agreement, and summaries of the other 14 pairs. The [three-input model](v5_model_3.json) lists every input, intercept and coefficient. The two score equations are transparent logistic regressions.
3. Let **q** estimate the probability of sufficient evidence. Let **p** estimate enrichment conditional on that evidence. Forecast enrichment for p ≥ ½ and depletion otherwise. Rank by **q × max(p, 1 − p)**. For example, q = 0.60 and p = 0.95 give 0.57, below 0.90 × 0.80 = 0.72. These are illustrative inputs. A clear sign alone need not earn a review slot.
4. Freeze the best regularization from 19 values per head and history length by leaving out one development study at a time. Apply the frozen rule to a separate set of studies. Withhold one whole field per rotation. Score correct, wrong and uncheckable separately. Bootstrap participants within study 10,000 times.
5. For the selective analysis keep a priority of at least 0.90 and require stable direction after dropping each visible field where possible. Check the cost in missed calls. The browser’s individual CRC demonstration retains its original all-three rule. V5 is the external study in the validation dashboard.

[Analysis lock](v5_plan.md) · [GPU training record](v5_training.json) · [Full results](v5_external.json) · [CSV](v5_table.csv) · [Cross-platform check](v5_replica.md)

## What transferred

Training used 102 development participants across TONIC, Schürch, PUCH and Tietscher. We evaluated the frozen models on [QUICHE](https://doi.org/10.5281/zenodo.14290163) breast cohorts and [stage III colorectal data](https://doi.org/10.5281/zenodo.13901180). The analysis retained 526 participant records, 1,233 distinct fields and 4,008,418 cells. These counts sum across studies. Cross-archive identities cannot be linked. The colorectal release had 163 tumor fields under our grouping versus 162 described in the [paper](https://doi.org/10.1038/s41698-025-00853-5). We retained the released labels. Each eligible participant appears in only one task. Study composition changes across tasks.

| Visible → total fields | Participant records | V5 correct / issued | V4 | Two-step logistic | XGBoost | V5 retained correct / retained |
|---|---:|---:|---:|---:|---:|---:|
| **3 → 4, primary** | 25 | **663 / 800** | 656 | 665 | 654 | 349 / 362 |
| 2 → 3 | 131 | 2,691 / 3,144 | 2,690 | 2,698 | 2,705 | 1,270 / 1,310 |
| 1 → 2 | 370 | 4,712 / 5,920 | 4,737 | 4,724 | 4,671 | 1,995 / 2,067 |

**The primary model did not beat every control.** At the fixed budget it verified 82.88% of slots (participant bootstrap 95% interval 78.38–86.63%). There were 39 wrong and 98 uncheckable. A simpler two-step logistic model verified two more. V5 without context scored 662. Against an exploratory [COZIpy forecasting adaptation](v5_cozi.md) the comparison was 663 versus 585. The original spatial statistic was not designed for this forecast.

Only two of 12 prespecified paired comparisons favored V5 with Holm-adjusted p < 0.05. Both were secondary. With two visible regions V5 gained 42 calls over the TONIC count baseline (adjusted p = 0.0374). With one region it gained 41 over XGBoost (0.0191) and trailed V4 by 25. We retain the earlier models and the negative comparisons.

## Four observations worth demonstrating

**1. The sampling design limits what a perfect model could achieve.** In 21 of the 100 primary rotations, fewer than eight pairs had enough hidden evidence. Even perfect foresight could verify at most 744 of 800 entries. Only 47 full V5 lists were completely right. Sharing six to ten slots across fields at the same total cost raised the ceiling to 775. Our exploratory allocation improved 663 to 671, with 11 fewer unsupported calls and three additional wrong directions. [See who gained and who lost](v5_budget.md).

![Review allocation and paired history reassignment](v5_budget.png)

**2. Selective accuracy hides who gets an answer.** The frozen gate retained 349 correct, seven wrong and six uncheckable cases. That is 96.41% correct at 45.25% coverage. It deferred 314 correct forecasts and retained only eight of 15 types. Just five lists remained complete and correct. In NeoTRIP, 25/32 retained entries were correct, compared with 254/258 in colorectal and 70/72 in Spain. A pooled score of 90% cannot guarantee a 90% yield in a new cohort. Only five NeoTRIP participants qualified for this task.

**3. Whose evidence matters?** Holding study and field count fixed, reassignment of a different participant history reduced expected primary yield from 82.88% to 79.03%. In 10,000 random permutations only three equaled or beat the observed result (adjusted p = 0.00040). This exploratory control also retains technical and sampling effects. It cannot identify a biological mechanism.

**4. A good tool output can accompany a wrong decision.** The original Qwen MCP experiment obtained all 60 eligible scores correctly but completed only 26 of 64 valid workflows. The [controller study](v5_agents.md) and [five-path ablation](v5_systems.md) separate model proposals, enforcement, tool execution, human stops, latency and GPU energy. A separate [local HTTP experiment](v5_fast.md) increased verified workflows per second from 21.39 to 52.65 at 16 clients and reduced p95 from 2.49 to 0.46 seconds. This was one local worker. [Raw load design](v5_load.md) · [Hosted and local routing](v5_routing.md).

## Answer quality and research limits

[See the full audit](v5_answers.md). The fresh 60-request panel passed 50 checks. In [PubMedQA](v5_pqa.md) the pinned 3B reader matched 337/500 labels, including only 3/55 maybe responses. The [exploratory calibrated reader](v5_cal.md) got 341/500 overall. Its 241/299 retained accuracy left 201 for review, 58 accepted errors and no correctly identified maybe labels in the full classification. This prevents a general claim of improved uncertainty recognition.

For context, [Jin et al.](https://aclanthology.org/D19-1259/) reported 68.1% for their 2019 system and 78.0% for an individual human on PubMedQA. Their training protocol differs. The [benchmark site](https://pubmedqa.github.io/) lists stronger results. This project has no verified world-ranking claim.

The next decisive tests would freeze the model on a new four-region cohort from an unaffiliated center, preregister a common slot budget and sampling policy with competitors, and have two blinded specialists adjudicate a random mixture of supported, contradicted, deferred and uncheckable reports. The current engineering checks do not measure patient benefit or replace human validation.
