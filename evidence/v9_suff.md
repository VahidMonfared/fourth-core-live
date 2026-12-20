# Can a small classifier detect when an abstract lacks evidence?

The frozen V9 reader gave a definite answer in every one of the 110 SciFact and 60 HealthVer cases where the reference annotation indicated insufficient evidence. A separate classifier recovered about three quarters of those cases in both panels. The cost of doing so changed sharply between sources.

**SciFact** gained 62 correct answers. The classifier caught 83 missing-evidence cases and displaced 21 previously correct answers. A simple word-coverage rule scored one more correct answer but sent 10 additional answerable claims to review.

**HealthVer** gained just one correct answer. The same classifier caught 46 missing-evidence cases and displaced 45 previously correct answers. Its false referral rate rose from 18.7% on SciFact to 55.8% on HealthVer. The classifier remains experimental. Neither the default reader nor the original transfer results changed.

## What changed on the same claims?

| Source and policy | Correct | Accuracy, 95% interval | Macro F1 | Missing evidence detected | False referrals |
|---|---:|---:|---:|---:|---:|
| SciFact · frozen reader | 123/276 | 44.6% (38.5–50.9) | .341 | 0/110 (0%) | 0/166 (0%) |
| SciFact · word coverage | 186/276 | 67.4% (61.5–73.0) | .588 | 91/110 (82.7%) | 41/166 (24.7%) |
| SciFact · classifier | 185/276 | 67.0% (61.1–72.7) | .585 | 83/110 (75.5%) | 31/166 (18.7%) |
| HealthVer · frozen reader | 85/180 | 47.2% (38.6–55.5) | .326 | 0/60 (0%) | 0/120 (0%) |
| HealthVer · word coverage | 83/180 | 46.1% (38.0–53.8) | .392 | 46/60 (76.7%) | 73/120 (60.8%) |
| HealthVer · classifier | 86/180 | 47.8% (39.5–55.8) | .414 | 46/60 (76.7%) | 67/120 (55.8%) |

Every row scores the entire panel. A referral is a `maybe` decision. It earns credit only when the reference says the supplied abstract is insufficient. A false referral counts every answerable claim sent to review, including claims the reader had answered incorrectly. No human adjudication occurred. Macro F1 gives equal weight to support, contradiction and insufficient evidence. Accuracy intervals use 10,000 percentile bootstrap draws with seed 184287, resampling 227 SciFact document clusters and 103 HealthVer clusters linked by claim or document. These intervals describe individual policies. They do not test paired differences.

## How the classifier works

The classifier reads the unwrapped claim and supplied abstract. It predicts the probability of insufficient evidence. At a probability of at least 0.50, return `maybe`. Otherwise keep the frozen reader's verdict. The simpler comparator returns `maybe` when fewer than half of the claim's distinct content words appear in the abstract. Both policies reuse sealed decisions. We measured no inference savings.

The CPU fitting script normalizes Unicode with NFKC, folds case and extracts word runs. It removes tokens of length one and scikit-learn's English stop words. A coverage fraction divides the number of matched distinct claim items by the number of distinct claim items, assigning zero to an empty denominator.

The 13 features comprise whole-abstract coverage of words, IDF-weighted words, rare words, adjacent word pairs, within-word character trigrams and tokens containing digits. Three features use the best single sentence for word, IDF-weighted word and trigram coverage. Four more measure the two log-transformed token counts, the distinct word overlap count and the largest such count in a single sentence. IDF equals 1 + ln((1 + 307)/(1 + document frequency)) on the retained training documents. Rare tokens have IDF of at least 4.

Standardize each feature using training statistics. Fit one L2 logistic regression with scikit-learn 1.7.1, C = 0.25, lbfgs, 1,500 maximum iterations and seed 184287. The largest absolute standardized coefficient was −0.890 for character trigram coverage. Greater spelling overlap predicted lower odds of insufficient evidence when holding the other features fixed. Correlated features and writing style limit this interpretation. Similar wording alone cannot establish that a claim is supported.

## Independence and limits

This follow-up was motivated by the original aggregate failure. It is exploratory. The [original SciFact assessment](v9_external_plan.md) remains frozen and used no SciFact training. This new classifier learned from the official [SciFact training split](https://aclanthology.org/2020.emnlp-main.609/). Of 809 records, it excluded 77 with multiple citations and 240 citing any of the 227 evaluation documents. The remaining 492 claims span 307 articles, with 202 insufficient and 290 answerable references. It also screened both evaluation panels for identical normalized claims, identical abstract text and shared consecutive 12-token evidence windows. No further records were excluded. The two corpora use different document identifiers, so text checks cannot rule out every shared publication or paraphrase.

The fit stage used the blinded evaluation text for overlap checks and prediction. It saved the code hashes, training digest, feature statistics, thresholds' decisions and input checksums before the scoring stage read the annotations. No threshold search or test-label fitting was performed. The [HealthVer panel](v9_more_plan.md) uses [Sarrouti et al.](https://aclanthology.org/2021.findings-emnlp.297/) as processed by [MultiVerS](https://aclanthology.org/2022.findings-naacl.6/), for noncommercial research. The same trained parameters were applied without adaptation. Neither panel establishes clinical utility or full benchmark performance.

## Reproduction

Prepare the original transfer inputs, archives, private indices and sealed V9 vote streams using the two linked protocols. Run the following from the repository root with assertions enabled.

```powershell
python -B scripts/v9_suff_fit.py
python -B scripts/v9_suff_score.py --save
python -B scripts/v9_suff_score.py --portable
```

Repeating the first command checks both decision vectors and the predicted probabilities against the local lock. Running the scorer without flags verifies the full regrade. The portable check needs the local lock, sealed decisions and prior reports. It validates checksums, thresholds, margins and metric arithmetic without reopening the raw source annotations. It cannot independently verify individual reference matches or bootstrap limits. Only [aggregate measurements and source hashes](v9_suff.json) are published for this experiment.
