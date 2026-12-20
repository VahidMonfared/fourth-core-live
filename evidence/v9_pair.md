# Can a second reader change the decision?

The two specialists agreed with the reference on 353 questions. Only Fiorillo was right on 45, only BioGPT on 26, and neither on 76. These are disjoint groups of the same 500 questions. **Even a perfect selector restricted to their two top labels can get at most 424/500.** This retrospective bound applies only to that pair of submitted decisions. A new classifier can use a third label. The 90% goal requires 450.

![Local reader overlap and full-coverage results](v9_pair.png)

## A measured follow-up

The local [Fiorillo replication](v9_results.md) remains the primary benchmark. The BioGPT rules were fixed after the first results were known, before measuring the [BioGPT implementation](v9_bio.md). All rows use the same official test, which has already been used in earlier studies. The developer of each external specialist fine-tuned its weights. Neither was retrained here. The empirical best row is exploratory.

| Rule | Correct / 500 | Accuracy | Macro F1 | Inconclusive found / 55 |
|---|---:|---:|---:|---:|
| Fiorillo | 398 | 79.6% | 0.570 | 1 |
| BioGPT-Large | 379 | 75.8% | 0.543 | 1 |
| Main combination, 2 to 1 | 399 | 79.8% | 0.570 | 1 |
| Equal average | 398 | 79.6% | 0.569 | 1 |
| Secondary combination, question discount | **404** | **80.8%** | **0.590** | **2** |
| Later ablation, product without discount | 403 | 80.6% | 0.578 | 1 |
| Later bounded rule | 401 | 80.2% | 0.584 | 2 |
| Bounded rule without discount | 399 | 79.8% | 0.570 | 1 |
| Bounded rule with a separate uncertainty check | 400 | 80.0% | 0.602 | 4 |

Write F for Fiorillo's calibrated score vector with the abstract, B for BioGPT with the abstract and Q for Fiorillo with just the question. Each is normalized over yes, no and maybe. The main combination averages (2F+B)/3. The secondary combination chooses the largest component of

~~~
score(c) = log F(c) + 0.5 log B(c) − 0.25 log max(Q(c), 10⁻¹²)
~~~

A class favored by question wording alone receives a discount. This is a heuristic using correlated readers. The softmax gives a set of scores, without a guarantee that 90% confidence means 90% correct. The later ablation set the final term to zero. Seven decisions changed and the net difference was one answer. Most of the numerical improvement was already present in the product. No causal attribution to the question-only term is warranted.

The 404/500 row has a 95% Wilson interval of 77.1–84.0%. It recovered 18 mistakes and lost 12 correct answers compared with 398/500, with 8 other changed answers remaining wrong. The unadjusted paired exact p-value was 0.362. The ten-bin calibration error deteriorated from 0.047 to 0.100. At a threshold of 0.80 this rule got 334/385 right and deferred 115. The older 364/500 baseline lost 56 of its errors and had 16 correct answers reversed. Comparison with [published GPT-4 protocols](v9_sources.md) is descriptive. We did not replicate GPT-4. The 80.8% figure exceeds 75.2% zero-shot by 5.6 points and trails the 82.0% Medprompt result by 1.2 points.

## Where the remaining errors are

Of the 76 cases neither reader got right, 53 were inconclusive, 12 were yes and 11 were no. The 404-answer combination itself recognized 255 of 276 yes answers, 147 of 169 no answers and 2 of 55 inconclusive answers. A system that never predicts maybe can get at most 445 correct even with perfect performance on other questions. Improving an accuracy-only leaderboard can conceal that failure. The current gap to 90% is 46 net corrections. No correct human resolutions are assumed.

## An exact shortcut for the bounded rule

In a separate follow-up, cap how much a later pass can move the winner. Start with log F. Subtract the maximum of 0.5 log B from its three entries and clip them below at −log 2. Subtract the minimum of −0.25 log Q from its entries and clip them above at log 1.5. Add these two corrections to log F. These caps are experimental choices, independent of any medical threshold.

1. If the lead of the largest log F over the runner-up exceeds log 3, neither remaining correction nor their sum can reverse the decision. Stop. This happened on **412** questions.
2. Otherwise use the bounded BioGPT correction. If the new margin exceeds log 1.5, skip the final pass. This happened on **62** more.
3. Evaluate the question-only correction on the remaining **26**. Ties always continue.

The largest possible change in a difference of two scores is at most the range of the added vector. This inequality proves the early decisions for the bounded rule. In an offline replay all 500 final labels were identical to those from always evaluating all three bounded passes. That uses **500 + 88 + 26 = 614 item evaluations** in place of 1,500, a 59.1% reduction. These are per-item reader evaluations, not HTTP requests. The early exit preserves labels only. It does not reproduce full probabilities or review thresholds. The bounded rule differs from the 404-answer rule on 19 items and got three fewer correct. No inference latency or energy savings were measured for this replay. A separate ablation used the ratio of smoothed Qwen vote frequencies on the development set for a maybe decision. It needed 62 additional pairs of votes in the full-score replay.

## Hardware and reproducibility

BioGPT used 59.62 seconds and 0.651 GPU-board Wh for inference, plus 17.99 seconds for model loading. The combined window used 0.753 Wh. Peak PyTorch allocation was 3,147 MiB and peak sampled GPU temperature was 61 °C. The 500 inputs used 163,148 tokens, without clipping. The BioGPT run used the short mobile profile with a 180-second GPU-phase cap and a 40% reserve. All thermal and CPU checks stayed enabled. See [implementation details](v9_bio.md). The 4B run included layer streaming, used a different tokenizer and prompt, and ran earlier. These measurements cannot establish comparative serving costs for a deployed system.

Code and input digests precede score generation. The primary comparison is fixed at revision 358a335. Run the commands below on an isolated research copy with new output paths and the original reference files staged. For stored outcomes the portable commands check published hashes and arithmetic without needing the datasets.

~~~powershell
python -B scripts/v9_pair.py lock
python -B scripts/v9_bio.py score
python -B scripts/v9_pair.py predict
python -B scripts/v9_pair.py score
python -B scripts/v9_pair.py portable
python -B scripts/v9_cascade.py seal
python -B scripts/v9_cascade.py grade
python -B scripts/v9_cascade.py portable
~~~

[Two-reader aggregates](v9_pair.json) · [Shortcut data](v9_cascade.json) · [Print figure](v9_pair.pdf)
