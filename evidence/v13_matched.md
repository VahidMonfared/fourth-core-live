# Retrieval raises the observed count above 410

**The 64-neighbor secondary rule reached 412/500 (82.4%, Wilson 95% interval 78.82% to 85.49%). The prespecified primary reached 405/500.** V9 stays available. The published [GPT-4 Medprompt score](https://pubmedqa.github.io/) corresponds to 410 correct answers. This is a descriptive lead of two for the secondary rule. Medprompt uses a different prompting and demonstration strategy. Its per-question outputs were unavailable for a paired test. Our readers can have upstream exposure to this benchmark.

[Interactive comparison](https://vahidmonfared.github.io/fourth-core-live/v13.html#memory) · [Frozen method](v13_memory.md) · [All memory arms](v13_memory.json) · [Paired statistics](v13_matched.json) · [Earlier V9 comparison](v13_international.md)

## What changed

The geometric pool combines the original V9 distribution with BioDecision, averaged in log space across three option orders. The correction starts from 500 development cases. For each case it stores a three-dimensional error vector equal to its one-hot reference minus the geometric pool. The reader compares a new case with this bank using the average overlap of four square-root probability vectors. The four distributions are Fiorillo, BioGPT, the V9 cost rule and the rotated reader. They are correlated.

The log-loss selection retrieved 64 neighbors with the highest similarity. It added their mean error vector to the initial probabilities, floored each class at .00001 and normalized. There is no retrieval of the source paper, withheld conclusion or answer by ID. A secondary rule selected this way can win on a familiar test even when the observed log loss on that test increases. The prior study evaluated 484 candidates on development. We report the main outcome and the more favorable secondary result together.

| Local rule | Correct | Yes / 276 | No / 169 | Maybe / 55 | Macro F1 | Balanced accuracy |
|---|---:|---:|---:|---:|---:|---:|
| Frozen V9 | 404 | 251 | 142 | 11 | .6590 | 64.99% |
| Primary, hidden states, k = 32 | 405 | 250 | 144 | 11 | .6607 | 65.26% |
| Geometric control for the secondary | 407 | 255 | 150 | 2 | .5938 | 61.60% |
| Lowest development log loss, k = 64 | 412 | 251 | 152 | 9 | .6605 | 65.75% |

Versus the geometric pool the secondary corrected 10 and lost 5 (exact two-sided p = .302). Versus V9 it corrected 17 and lost 9 (p = .169), with five changes between wrong answers. It recovered seven more “maybe” cases than the geometric pool but two fewer than V9. The primary preserved the 11 “maybe” hits in aggregate. The secondary reader had one unique correct answer on the 42 items that all ten archived readers missed.

## Comparison on the same questions

The secondary observed accuracy, macro F1 and balanced accuracy were above all ten individual archived runs. Their highest scores across those metrics were 81.6%, .6386 and 64.44%. The V9 and primary retrieval rules are separate local controls. The ten-reader plurality vote got 409 right. Against the strongest single reader by accuracy, Qwen 3.7 Plus, only the secondary retrieval rule was right 24 times and only Qwen was right 20 times. The unadjusted two-sided exact p was .652. The findings support neither a decisive lead over the nearest reader nor a world record.

The original primary comparison remains in the memory report. The follow-up comparison was motivated by the observed secondary result. It treats both rules symmetrically. For each rule compare all ten [archived submissions](https://doi.org/10.5281/zenodo.21736710), their plurality vote and V9 on all 500 question IDs. Use exact paired McNemar for accuracy, and 100,000 paired random exchanges for each macro F1 and balanced accuracy contrast. Apply Holm over 2 × 12 × 3 = 72 tests. Four adjusted p values are below .05, all in favor of the secondary rule.

| Endpoint | Archived reader | Adjusted p |
|---|---|---:|
| Accuracy | GPT-OSS 20B | .00533 |
| Accuracy | DeepSeek V4 Pro | .00929 |
| Macro F1 | Llama 3.1 8B | .00980 |
| Macro F1 | GPT-5.6 Luna | .03036 |

This adjustment addresses these 72 contrasts only. It cannot account for the entire iterative development history, change in data distribution, differences in prompts, pretraining exposure, or the choice to study a promising secondary result.

## How stable was first place?

Repeat the [paired bootstrap](v13_ranks.md) separately for each new local rule and the same ten archived systems. The three reference class sizes stay fixed. The secondary was first alone in 65.605% of draws for accuracy, 69.480% for macro F1 and 60.846% for balanced accuracy. Its central 95% of ranks spanned 1 through 4 on each measure. The primary was first alone on accuracy in 24.994% of draws. These percentages describe samples from the 500 questions.

## What happened to the probabilities?

In six cases the secondary rule assigned less than .001 to the reference class. The [half-count experiment](v13_smooth.md) removed that extreme by spreading a small amount of probability across all three classes. All 500 answers remained identical. Mean log loss fell from .65900 to .56399, Brier score fell from .29447 to .29235 and the ten-bin calibration error fell from .07210 to .06551. The paired bootstrap interval for the change in mean log loss was −.1647 to −.0369. The number retained by the .80 score gate changed from 366 to 362. This post hoc adjustment requires a fresh sample. [Full calibration report](v13_smooth.json).

## Reproduction

Run the retrieval fit and forecast commands before the memory scorer. The matched comparison requires the earlier [archive setup](v11_sources.md). Portable checks use only the full source release and its saved aggregate files.

~~~powershell
python -B scripts/v13_memory.py fit
python -B scripts/v13_memory.py predict
python -B scripts/v13_memory_score.py score
python -B scripts/v13_matched.py score
python -B scripts/v13_matched.py verify
python -B scripts/v13_matched.py portable
python -B scripts/v13_smooth.py predict
python -B scripts/v13_smooth.py score
python -B scripts/v13_smooth.py verify
python -B scripts/v13_smooth.py portable
~~~
