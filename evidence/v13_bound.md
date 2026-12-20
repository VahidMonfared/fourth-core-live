# Can changing two reader weights close the gap?

**This diagnostic uses the test answer key. Every value it computes is an oracle bound.** Only the original [Study 12 reader forecasts](v12_plan.md) were made without that key. The diagnostic exports counts, checksums and aggregate verification information. It never returns a fitted weight, class offset, question identifier, or individual decision. None of its outputs may feed model selection or prediction on this benchmark.

The two targets are 411 correct answers to exceed 82% and 425 to reach 85% on 500 questions. A certified upper bound below a target rules out that target for the specified family on these inputs. A bound above a target makes no claim about attainable performance on unseen examples.

## Three different limits

1. **One shared weight.** Mix the logs of the sealed V9 probabilities and the sealed BioDecision three-order probabilities. The same weight applies to all questions and all classes. Weight zero uses V9, weight one uses the rotated reader, and the midpoint reproduces the V12 geometric pool within a numerical check.
2. **One shared weight and two class offsets.** Add any real constant to all “no” scores and another to all “maybe” scores. A common shift of all three labels has no effect. This includes any three positive class multipliers followed by renormalization, with positive common temperature irrelevant to rank. It does not cover a different weight per example, a new prompt, or a new reader.
3. **An answer-key selector.** For each question, check whether the correct label appears among any of the 18 full-length forecasts sealed by V12. This count is exact for an imaginary selector with access to the key. The repeat arm covers only 40 questions and is excluded. The 18 labels are related decisions from a smaller number of readers. This selector and the two continuous families have different feasible sets. A new mixture could issue a label absent from all 18 stored forecasts.

The report gives a lower and upper count for the best possible answer-key choice in each family. If they agree, the optimum count is exact. Otherwise, the shortfall uses the upper count and is conservative. **A zero shortfall never means that a new model has met the target.**

## The continuous calculation

Write the weight as w in [0, 1]. For a question with reference class t and a rival j, let v and h be the two saved probability vectors. Define the unshifted score gap

~~~
g(t,j,w) = (1 − w) log(v[t]/v[j]) + w log(h[t]/h[j]).
~~~

The reference can win only when each rival's offset minus the reference offset is at most the corresponding gap. The upper calculation grants every equality to the reference, even if the actual decision rule would break that tie the other way. The lower calculation enforces a strict lead.

### One weight

Each gap is affine in w. A nonnegative gap describes either the entire weight range, no feasible weight, or a closed interval. Intersect the two rival constraints for each question. Sort interval endpoints exactly as rational numbers and process starts before ends at the same coordinate. The largest overlap gives the maximum number simultaneously feasible. We run this sweep twice with outward and inward numerical bounds.

### Two more degrees of freedom

For a whole weight interval, maximize each affine gap separately at one of its two endpoints. This relaxed system may give different rivals more favorable weights than any one predictor can use. It can only enlarge the feasible set, so its optimum bounds all weights between the endpoints, including unsampled weights.

Let A be the “no” offset and B be the “maybe” offset relative to “yes”. After the relaxation, every question has one of these forms, with question-specific thresholds.

| Reference | First requirement | Second requirement |
|---|---|---|
| Yes | A ≤ a | B ≤ b |
| No | A ≥ a | B − A ≤ c |
| Maybe | B ≥ b | B − A ≥ c |

For a fixed A, lowering B can only help yes and no questions. If no maybe question is satisfied, a sufficiently small B works. Otherwise lower B until it reaches the highest threshold among the satisfied maybe questions. At least one such question is a pivot with B = max(b, A + c). Every optimum is therefore covered by one sweep for no maybe hits or by trying each maybe pivot.

For that pivot a yes row with limits (u, v) requires v ≥ b and A ≤ min(u, v − c). A no row with limits (u, v) requires v ≥ c and A ≥ max(u, b − v). Each other maybe row with thresholds (u, v) has one of four states.

| Pivot relation | Remaining requirement |
|---|---|
| b ≥ u and c ≥ v | Always satisfied |
| b ≥ u and c < v | A ≤ b − v |
| b < u and c ≥ v | A ≥ u − c |
| b < u and c < v | Impossible |

Counting these one-sided inequalities is another sorted event sweep with starts before ends. This solves each relaxed two-offset problem over **all real offsets** without a bounded search box.

### Tightening the certificate

Start with [0, 1] and repeatedly bisect the pending interval with highest upper count. Use the same offset sweep at individual weights with inward bounds for a feasible lower count. The pending intervals continue to cover the entire weight domain. Their largest upper count remains valid if the lower and upper bounds meet, after 256 splits, or at the dyadic depth limit of 24. The report includes an unordered histogram of the final upper counts, without interval locations.

For numerical enclosure, the script takes both each probability's exact JSON decimal and the exact value of its binary64 interpretation. It uses Python Decimal natural logs at precision 60, expands to neighboring representable values, then rounds outward in units of 10⁻¹². Directed subtraction bounds both score gaps. The lower test subtracts one additional unit to exclude exact ties. All subsequent event coordinates and comparisons use integers or exact fractions. The certificate concerns mathematical log mixtures of these saved probabilities, without assuming that stored network activations are exact.

## Reproduction and limits

Run the synthetic test independently. It checks 250 small offset systems by exhaustive enumeration, 18 small continuous three-variable systems by exact vertex enumeration, and examples with ties and separated winners.

~~~powershell
python -B scripts/v13_bound.py selftest
~~~

Once the private V12 study has sealed all test forecasts and produced its test report, run the following from the project root.

~~~powershell
python -B scripts/v13_bound.py score
python -B scripts/v13_bound.py verify
python -B scripts/v13_bound.py portable
~~~

Score and verify check the original seals, source digests, forecast alignment and agreement with every reported count before evaluating the bound. They require the prepared private V12 workspace and official reference file. Score creates the aggregate file results/v13_bound.json only if absent. Verify requires a matching existing result. Portable checks the aggregate arithmetic, source receipts, interval counts and per-class limits without access to the key. Independent reconstruction of the mathematical certificate requires the private inputs. This analysis provides no independent validation of pretraining exposure, clinical use or worldwide rank.
