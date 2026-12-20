# Can a calibration rule improve recognition of “no” without losing overall accuracy?

This is an exploratory reuse of the [BioASQ 11b panels](v11_external.md). The earlier [binary threshold results](v11_balance.md) and the 139-question low-confidence queue were known before designing this experiment. No new dataset or new language model run enters this study. The 472-question replication is unsuitable for claims about untouched data.

## Frozen comparison

Use only the first 500 questions to fit and choose a rule. Align each panel's existing anonymous text and score arrays with the original BioASQ question order using the existing digests. Both panels contain only yes/no references. PubMedQA and all V12 inference data are outside this experiment.

Let s be the no score divided by the sum of the yes and no scores. Predict no at or above a cutoff. Compare these rules.

* Keep both previous uncalibrated cutoffs, 0.50 and 0.16.
* Choose a cutoff on s under the same objective as the new model.
* Fit a logistic model and evaluate it at 0.50 and at a development-selected cutoff. The selected cutoff is the primary experiment.

The logistic features progress from one log odds value to a second measure of ambiguity and nonlinear score terms. The third set adds a compact group of null, disagreement and question cues. The fourth adds all [V11 text features](v11_text.md) and generic question forms. No article identifiers, biomedical topic lists, answer fields or source-specific hand labels are features. The text is the same capped evidence already supplied to Fiorillo.

Use ten repetitions of five stratified folds with seeds 184287 through 184296. Estimate means and scales on the training fold. Compare four feature sets and six ridge settings by the mean log loss of out-of-fold predictions. Break ties toward simpler features and then stronger regularization. Average the selected model’s ten held-out probabilities for each development row, and refit on all 500 for deployment. Development summaries following selection can be optimistic.

For both selected cutoffs, search 0.01 through 0.99 in steps of 0.01. Require at least 82% development recall on no questions and maximize the mean of accuracy and balanced accuracy. Balanced accuracy averages yes and no recall. Break ties by macro F1, proximity to 0.50, then the smaller cutoff. This development constraint gives no guarantee for the replication.

## Fixed review budget

Set aside exactly 139 of 472 questions in every analysis. The original queue sorts the largest of the three raw scores from low to high. Other queues sort estimated error risk from high to low. For an issued yes answer the risk is the calibrated no probability. For an issued no it is one minus that probability. Ties follow the original panel order.

Compare the original queue with re-ranking the **same 0.50 decisions** by calibrated risk. The paired queue comparison counts original errors uniquely captured by each queue. For each decision rule also examine a class-aware alternative. Allocate the 139 slots between predicted yes and predicted no proportionally to their frequency, rounding the no quota to the nearest integer. Prioritize risk within each predicted class. This balances review rates by predicted class. True-class coverage is measured separately.

Report both the results on all 472 and the 333 retained answers. Include no recall, no precision, class-specific coverage, balanced accuracy, macro F1 and review yield. No reviewer is presumed to fix any mistake. Selective accuracy uses a different denominator from full accuracy. Exact two-sided McNemar tests compare full decisions with both fixed cutoffs. The two main tests also receive Holm correction as one family. Other comparisons are exploratory diagnostics.

## Reproduction

Use Python 3.10 or newer. Model fitting uses scikit-learn and NumPy on one CPU thread. The private prediction file contains decisions and queues and must remain local. The aggregate-only check requires only the standard library, this script and the four public JSON files.

~~~sh
python -B scripts/v12_balance.py lock
python -B scripts/v12_balance.py fit
python -B scripts/v12_balance.py predict
python -B scripts/v12_balance.py score
python -B scripts/v12_balance.py portable
~~~

The lock hashes the protocol and source code. The fit stage can read only the first panel’s inputs and matching references. The blind stage cannot open the archive. Only after rechecking the saved predictions and queue hashes does the grading process permit access to the second panel’s references. The portable check reconstructs the reported rates, paired changes and tests from public counts. It cannot independently grade individual responses.
