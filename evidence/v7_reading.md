# Does combining local readers improve research answers?

**Combining Qwen2.5 3B and 7B recovered 45 answers that the direct 3B reader missed and lost 18 it had right.** The net gain was 27 answers, from 337 to 364 of 500 (72.8%, 95% Wilson interval 68.7–76.5%). The cost of this gain was a severe blind spot. The fitted model never selected *maybe*, missing all 55 uncertain cases.

Examining the fitted coefficients exposed a shortcut. A label-only implementation can reproduce every decision in a replay with 584 calls in place of 1,000. This shortcut preserves every error too.

These are [PubMedQA](https://aclanthology.org/D19-1259/) reading questions. Each reader sees a question and abstract excerpts with the conclusion withheld. A correct answer must match the reference label yes, no or maybe. A maybe is a real label. This benchmark tests reading and cannot establish diagnostic accuracy or the accuracy of a spatial forecast.

## Every route on the same 500 questions

Q3 and Q7 denote Qwen2.5 at 3B and 7B. L8 denotes Llama 3.1 at 8B. A head is a small multinomial logistic regression trained on votes and optional text features. The language models kept their original weights. The [direct measurements](v6_gpu_pqa.md) describe hardware and energy. The bold row was selected before grading.

| Policy | Development accuracy | Test correct | Accuracy | 95% interval | Macro F1 | Calls | Active s, estimated |
|---|---:|---:|---:|---:|---:|---:|---:|
| Original Qwen 3B (V5) | — | 337/500 | 67.4% | 63.2–71.4% | 0.503 | 500 | — |
| Qwen 3B | 66.2% | 337/500 | 67.4% | 63.2–71.4% | 0.503 | 500 | 105.2 |
| Qwen 7B | 67.6% | 330/500 | 66.0% | 61.7–70.0% | 0.541 | 500 | 172.3 |
| Llama 8B | 57.2% | 294/500 | 58.8% | 54.4–63.0% | 0.312 | 500 | 232.7 |
| Three-reader vote | 68.2% | 349/500 | 69.8% | 65.6–73.7% | 0.544 | 1500 | 510.2 |
| Q3 head | 68.7% | 334/500 | 66.8% | 62.6–70.8% | 0.464 | 500 | 105.2 |
| Q7 head | 73.4% | 361/500 | 72.2% | 68.1–75.9% | 0.498 | 500 | 172.3 |
| L8 head | 58.3% | 306/500 | 61.2% | 56.9–65.4% | 0.399 | 500 | 232.7 |
| **Q3 + Q7 head** | 74.4% | 364/500 | 72.8% | 68.7–76.5% | 0.508 | 1000 | 277.5 |
| Q3 + L8 head | 68.4% | 340/500 | 68.0% | 63.8–71.9% | 0.473 | 1000 | 337.9 |
| Q7 + L8 head | 73.4% | 362/500 | 72.4% | 68.3–76.1% | 0.501 | 1000 | 405.0 |
| Q3 + Q7 + L8 head | 74.4% | 366/500 | 73.2% | 69.2–76.9% | 0.511 | 1500 | 510.2 |
| Escalation | 72.4% | 361/500 | 72.2% | 68.1–75.9% | 0.503 | 703 | 176.8 |

Development values average three rounds of five-fold validation on the same 500 non-test questions. They reflect model selection. Each row uses all 500 official test questions once. Active seconds sum cached timing records from the measured runs after subtracting cooling waits. These totals omit model switching, loading, warmup, CPU policy overhead and thermal interactions. The simulated policies have no measured wall time or energy. The V5 row is a separate earlier run.

The three-reader head reached 366 correct on the test questions, two more than the selected pair. The two heads tied on development accuracy and macro F1, so the predeclared selection rule favored the pair with fewer calls. Using the third model would add 500 calls. The 7B-only head matched the escalation policy at 361 correct with 203 fewer calls, a reason to retain the simple comparator.

## A post-hoc check explains the entire decision rule

The selected logistic model uses only two votes. Let `a` be the 3B vote and `b` the 7B vote. For each potential answer `j`, the model adds a class intercept and one weight from each reader, then takes the largest score. An invalid reader response contributes zero.

```text
score[j] = bias[j] + weight_3B[j, a] + weight_7B[j, b]
decision = argmax(score)
```

We evaluated every combination of yes, no, maybe and invalid, giving 16 possible inputs. The [complete table](v7_read_shortcut.json) includes the seven invalid combinations that did not occur on this test. The coefficients imply the following equivalent rule for the winning class.

1. If 7B returns yes or no, use that label. The 3B vote cannot change the decision.
2. Otherwise look at the 3B vote. Accept a yes or no if present.
3. If neither vote is definite, the winning class is yes. This is a failure mode of the fitted model. A system relying on uncertainty should flag this state for review.

| 7B vote | When 3B says yes | When 3B says no | When 3B says maybe | Total |
|---|---:|---:|---:|---:|
| Yes | Yes · 218 | Yes · 40 | Yes · 5 | 263 |
| No | No · 18 | No · 130 | No · 5 | 153 |
| Maybe | Yes · 32 | No · 42 | Yes · 10 | 84 |

Each cell shows the output label and number of test items. Even when both models returned maybe, all ten responses became yes. None of the 16 input states can produce a maybe decision. This reveals a structural limitation of these fitted coefficients.

Running 7B first would skip 3B on 263 yes and 153 no responses. The remaining 84 cases require the smaller reader. This replay reproduced **500/500 classifications with 41.6% fewer calls**. Summed active request times fell from 277.5 to an estimated 189.7 seconds. The test reconstructed all original probabilities to within 10⁻¹² using both votes. The shortcut alone preserves the winning class, and still needs the second vote when a probability is requested. This is a post-hoc software check, separate from the planned 3B-first escalation experiment. No mixed-model runtime or energy saving was measured.

## Which answers were missed?

The selected pair made 136 errors. Of these, 55 came from uncertainty cases.

| Reference | In test | Predicted | Correct | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|
| yes | 276 | 305 | 232 | 76.1% | 84.1% | 0.799 |
| no | 169 | 195 | 132 | 67.7% | 78.1% | 0.725 |
| maybe | 55 | 0 | 0 | 0.0% | 0.0% | 0.000 |

The pair returned yes on 36 reference maybes and no on 19. Precision is reported as zero by convention for a class never predicted. Macro F1 fell from 0.544 for a simple majority vote to 0.508 for the selected pair. The [complete metric file](v7_read.json) contains every policy’s label counts, predictive errors and per-class statistics.

## Paired changes

Each row compares the selected policy with the same question answered by the named reference. A win corrects a reference error. A loss creates a new error. Two different wrong labels also count as a changed answer.

| Reference | Wins | Losses | Changed | Difference, percentage points | Exact p |
|---|---:|---:|---:|---:|---:|
| Original Qwen 3B (V5) | 45 | 18 | 78 | +5.4 | 0.0009 |
| Qwen 3B | 45 | 18 | 78 | +5.4 | 0.0009 |
| Qwen 7B | 45 | 11 | 84 | +6.8 | <0.0001 |
| Llama 8B | 114 | 44 | 175 | +14.0 | <0.0001 |
| Three-reader vote | 30 | 15 | 68 | +3.0 | 0.0357 |

Two-sided exact McNemar tests use discordant correctness only. These are exploratory comparisons without a multiplicity adjustment. The reference labels and earlier V5 baseline had already been studied in this project. No test example entered the fitting split. Other studies may use different prompts, training corpora and hardware. The [published GPT-4 zero-shot estimate](https://arxiv.org/pdf/2303.13375) was 75.2%, equivalent to 376 correct. The selected local pair was 12 answers below that reference. No matching per-item GPT-4 responses are available here. See the [published comparisons](v6_global.md).

## Can a small reader escalate only when needed?

The secondary policy began with the 3B-only head. If its highest estimated probability fell below 60%, the policy asked the 7B reader for a second vote and applied the two-reader head. On development questions the mean was 1.445 calls per question, under a limit of 1.5. On test questions it escalated 203 times and used 703 calls, averaging 1.406 per question. It got 361/500 right, 72.2% (68.1–75.9%).

Relative to always using both readers, escalation saved 297 calls (29.7%) for three fewer correct answers. It changed 24 labels and missed all 55 reference maybes. The 3B-first policy had 176.8 estimated active seconds despite its 703 calls. A smaller call count alone cannot determine response time when the model sizes differ.

The sweep covered 19 confidence thresholds from 0.50 through 0.95 and three alternatives, plus never escalating. Each alternative reused the first vote if it needed it. No extra model generations were issued for the simulation.

## What does the 80% confidence cutoff exclude?

**The selected pair retained zero questions.** Its highest assigned probability was 61.9%, so selective accuracy at the planned 80% threshold is undefined. The same fixed threshold was applied to every fitted head. A high-confidence maybe is eligible. This probability is a selection score and carries no promise about accuracy. A retained score is meaningful only with its denominator, coverage and label mix.

| Head | Correct / retained | Coverage | Retained accuracy | 95% interval | Held back | Reference maybes retained |
|---|---:|---:|---:|---:|---:|---:|
| Q3 head | 1 / 3 | 0.6% | 33.3% | 6.1–79.2% | 497 | 2 |
| Q7 head | 0 / 0 | 0.0% | — | — | 500 | 0 |
| L8 head | 11 / 17 | 3.4% | 64.7% | 41.3–82.7% | 483 | 3 |
| Q3 + Q7 head | 0 / 0 | 0.0% | — | — | 500 | 0 |
| Q3 + L8 head | 1 / 3 | 0.6% | 33.3% | 6.1–79.2% | 497 | 2 |
| Q7 + L8 head | 0 / 0 | 0.0% | — | — | 500 | 0 |
| Q3 + Q7 + L8 head | 0 / 0 | 0.0% | — | — | 500 | 0 |

## How the choices were made

Two disjoint sets of 500 questions were verified by exact text and source ID. Each reader supplied one fixed vote per question. We tested all seven nonempty reader subsets. For each we compared three feature sets, eight regularization strengths and two weighting choices. This produced 336 fitted candidates and 5,040 training-fold fits. The pool also included each raw reader and a majority vote, breaking a three-way tie with Q7. The primary rule ranked mean accuracy, then mean macro F1, then fewer calls. Repeated folds reused the same questions.

Feature set 1 encodes the three possible votes from each reader. Set 2 adds question and excerpt length and the earlier V5 language indicators. Set 3 adds agreement, unanimity, question type and signals for uncertainty, null findings and numeric contrasts in the final 80 words. Scaling and inverse-frequency weights were computed inside the training fold. When enabled, each label received the square root of the inverse frequency, normalized to unit mean. Smaller C applies more shrinkage.

| Reader subset | Fitted feature set | C | Weighted | Selected within subset |
|---|---:|---:|---|---|
| Q3 | 3 | 0.003 | No | Q3 head |
| Q7 | 1 | 0.003 | No | Q7 head |
| L8 | 3 | 0.01 | No | L8 head |
| Q3 + Q7 | 1 | 0.003 | Yes | Q3 + Q7 head |
| Q3 + L8 | 3 | 0.003 | No | Q3 + L8 head |
| Q7 + L8 | 1 | 0.003 | No | Q7 + L8 head |
| Q3 + Q7 + L8 | 1 | 0.003 | Yes | Q3 + Q7 + L8 head |

## Reproduction

The [selection plan](v7_reading_plan.md) and [development protocol](v6_gpu_dev_plan.md) precede grading. The fitting process allowed only designated data files. Coefficients and choices were sealed before the test votes were applied, and predictions were sealed before the independent scorer opened the official key. The procedure used one CPU thread for fitting. No clinical labels, model weights, abstract text or answer key are needed to run the packaged integrity checks.

Run `python -B tests/v7_read_checks.py` in the private source package to verify selection, enumerate all 16 vote states, replay the vote and cascade, and check the reported metrics. An exact item-level replay also requires the original sealed reader streams, development data and official key. With those inputs, run `python -B scripts/v7_read_fit.py` and `python -B scripts/v7_read_score.py` in the original environment. A fresh hardware run changes the timing hashes. Use a separate clean checkout with the frozen protocol, new measurement streams and no existing output seals for that experiment. Use `--save` on the scorer only for a new result.

Repeating the full single-thread fit on the original six measurement streams reproduced both the development and prediction files byte for byte. This checks the downstream fit on fixed reader outputs. A second GPU generation run could still change reader outputs or timing.

| SHA-256 seal | Value |
|---|---|
| lock | `5ef739a47fb984a11714e345d875c29322a4429b7217ec15366e68d33fc9b50f` |
| development | `918b259dc6d7b28522665d13b8786f9205e79c1d61f8c966065479018d8f4a37` |
| test | `6416f365bce9b652bc85ca5742442f3d5746fb7c93fe9e7f31e20bbe78a06dda` |
