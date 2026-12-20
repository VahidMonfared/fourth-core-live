# How many questions can we answer at a 90% accuracy target?

A reviewer needs two numbers together. **Selective accuracy** counts correct answers among the questions the system keeps. **Coverage** counts the questions kept out of all 500. A policy can achieve high accuracy by sending many questions to review. [The full-coverage study](v10_plan.md) has a separate goal of 450 correct answers out of 500.

This protocol was locked before scoring the new views. It is an exploratory follow-up to earlier work on the same benchmark. The earlier canonical-view scores were known. The primary input to this experiment is the mean of three presentations of the same abstract. It uses no BioGPT or question-only stream. It evaluates evidence reading separately from the browser agent.

## Read the report

The public aggregate has two branches. In `primary`, compare development and official test performance for a rule calibrated only on the 500 non-test questions. In `sensitivity`, inspect a separate post hoc two-fold analysis on the official questions. Keep the former as the main result regardless of the latter.

| Rule | How the cutoff is chosen | Interpretation |
|---|---|---|
| bounded | Smallest candidate with simultaneous lower accuracy bound at least 90% on development | Main decision rule |
| empirical | Smallest candidate with observed accuracy at least 90% on development | Effect of ignoring sampling uncertainty |
| fixed_080 | Always 0.80 | Common reference threshold |
| all | Always zero | All 500 predictions, no review |

If a learned rule has no qualifying cutoff, it sends all questions to review. Its coverage is zero and accuracy among kept answers is undefined. Null values in the report preserve this distinction. No credit is awarded for hypothetical human corrections.

For each rule report the numerator, denominator, kept fraction, number of errors, number deferred, and number of true inconclusive items that received a definite answer. A positive accuracy gap means the held-out rate is higher than the corresponding development rate. Multiply the signed gaps by 100 for percentage points. These differences can reflect sample mix, prior training exposure or chance. They cannot by themselves establish a distribution shift.

## Frozen calculations

Each input contains 500 aligned, anonymous triples for yes, no and maybe. We normalize each triple and average the probabilities of each class across the canonical, heading-free and results-focused views. The class with the highest mean wins. Ties follow the order yes, no, maybe. The confidence score is the winning mean. The unit of analysis is one question, even though three scores contributed to its answer.

At each fixed cutoff in {0, 0.70, 0.80, 0.85, 0.90, 0.95}, keep scores at least as large as the cutoff. Let $n$ be the count kept and $k$ the count correct among them. When $0<k\le n$, solve for the one-sided Clopper–Pearson lower bound $L$ using

$$
\sum_{j=k}^{n}{n \choose j}L^j(1-L)^{n-j}=0.05/6.
$$

Use zero when $n>0$ and $k=0$. An empty set is ineligible. Among qualifying cutoffs select the smallest to maximize retained coverage on the grid. For example, if every kept answer is correct, the bound reduces to $(0.05/6)^{1/n}$. Even with no observed errors, fewer than 46 kept questions cannot clear 90% under this rule.

**What the bound assumes.** With a fixed scoring model independent of an independent and identically distributed calibration sample, the correct count conditional on the retained count has a binomial law for each fixed cutoff. Each individual lower bound has at most 0.05/6 probability of exceeding its population accuracy. Summing these probabilities gives a family error bound of 0.05 across the six cutoffs, even though their selected subsets overlap. Thus, under those assumptions, selecting a qualifying cutoff has at most a 5% chance of certifying a population accuracy below 90%. The argument does not require the score itself to be calibrated. It also does not guarantee a particular realized accuracy on the next 500 items.

**The independence assumption is compromised here.** The [Fiorillo checkpoint](v9_sources.md) was developed using PQA-L training and validation examples. These non-test examples can overlap this calibration set. The authors and this project have previously evaluated the official benchmark. Treat the bound as a reproducible decision criterion and check the observed held-out outcome directly. This study cannot certify 90% accuracy on future papers or patient data.

For reporting on the official split, each fixed rule receives a one-sided 95% lower limit among kept items. The three reference subgroups also receive separate lower limits using 0.05/3 within a rule. These limits are descriptive here. They do not correct for comparing multiple rules or for historical use of the benchmark. No cutoff is selected from official results in the main analysis.

## Where inconclusive evidence goes

The output for each policy contains a three-by-four count table. Rows are reference labels. Columns are yes, no, maybe and defer. A prediction of “maybe” is a retained answer. A deferral is a request for review.

* **Inconclusive items answered definitively** are the yes and no columns in the maybe row, stored as the error count for that reference class. Inspect this count alongside total inconclusive support and the number deferred.
* **Maybe recall** divides correctly retained maybe predictions by all inconclusive references, including those deferred. **Maybe precision** divides the same numerator by all retained maybe predictions.
* **Maybe error share** measures the fraction of all kept errors that occur on inconclusive references. An empty error set yields an undefined share.

High aggregate accuracy can coexist with poor recognition of inconclusive evidence. The main rule makes no subgroup guarantee.

## Cross-fit sensitivity analysis

This secondary calculation always runs after the development-calibrated result has been saved. Sort the 500 zero-based question positions by SHA-256 of the UTF-8 string formed by appending the decimal position to the fixed prefix in the lock. Split the ordered list into halves of 250, independently of questions, labels and scores.

Fit all four policies using labels from the first half and apply them to the second. Reverse the roles and repeat. Each answer used in the pooled result was produced without its own fold's reference labels in cutoff fitting. The code completes both prediction passes before computing held-out counts. The test includes a synthetic perturbation check that changing all references in one held fold leaves its own actions unchanged.

Combine counts across held folds before dividing. A fold that defers everything contributes 250 deferrals. Fold-specific thresholds and calibration tables remain visible. Pooled decisions share calibration samples, so the script assigns no independent-binomial confidence limit to the pooled result. The official labels influence other questions' cutoffs in this analysis. It is a post hoc calibration diagnostic, unsuitable for a fresh-holdout or zero-shot claim.

## Run and audit

The script uses only the Python standard library with assertions enabled. Run it from the repository root. The synthetic test checks exact tail inversions, tied scores, zero coverage, subgroup errors, label isolation and aggregate validation.

~~~sh
python scripts/v10_risk.py selftest
python scripts/v10_risk.py lock
~~~

The lock pins the script, class order, reference digests, six cutoffs, error allocation and split procedure. The script refuses to replace different existing files. Once the private inputs exist, run each stage after the preceding one succeeds.

~~~sh
python scripts/v10_risk.py fit
python scripts/v10_risk.py predict
python scripts/v10_risk.py score
python scripts/v10_risk.py sensitivity
python scripts/v10_risk.py portable
~~~

The fit stage reads only the three development probability arrays and the training labels. The prediction stage reads only the fixed plan and three test arrays. Only the scoring and sensitivity stages may read the official answer key and its established ordering. All stages share the frozen lock. Inputs follow the naming pattern `results/v9_values_{dev,test}_{canonical,noheader,focus}.json` and are expected to use the established V9 row order. Anonymous arrays cannot independently establish row identity. Upstream staging and array hashes support that audit.

The public files are `results/v10_risk_lock.json` and, after scoring and sensitivity analysis, `results/v10_risk.json`. Intermediate decisions stay local in `.runtime/v10_risk`. With the two public files and the original script, the portable stage can check arithmetic, confidence limits, candidate selection, split hashes, count conservation and agreement of fixed controls across analyses. It cannot recreate labels or verify item-level correctness independently.
