# Can earlier fact checks calibrate later answers?

[HealthFC](https://aclanthology.org/2024.lrec-main.709/) uses the class “not enough information” for a different purpose than PubMedQA's “maybe”. A reader trained on scientific abstracts can underuse this class on fact checks. This supervised follow-up tests whether a small decision layer trained on older claims can improve predictions on newer articles from the same source. The two readers stay frozen. Earlier [V12](v12_health.md) tests use the full 708-case panel without this adaptation.

This is a retrospective analysis on supplied evidence. The newer articles were already part of the V12 panel. Article date measures when an article appeared in this source, without identifying when its underlying studies or either reader's training data became available. Calendar separation at the calibration step does not establish an unseen source, clean foundation-model pretraining, clinical performance, or a world ranking.

## Data and time boundary

Credit goes to [Vladika, Schneider and Matthes](https://aclanthology.org/2024.lrec-main.709/), [Medizin-transparent](https://medizin-transparent.at/) and the University for Continuing Education Krems. The [pinned release](https://github.com/jvladika/HealthFC/tree/9f31d765e5d4a99bd9fff667e82de503bc5684f5) is licensed [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/). Keep this a private noncommercial evaluation. The original text, masked inputs, article links, labels, selection indices and individual outputs stay local. The public report contains aggregate statistics and model parameters. See [V12's source and attribution notes](v12_health.md).

Reconstruct each anonymous V12 input from the allowed claim and evidence columns, verify its unique source match and recheck the hash of the exact row order. For metadata, project only the article date and URL in addition to those two fields. Normalize each article using the URL path, ignoring case, query, fragment and terminal slashes. No input features come from dates, URLs, verdicts or explanations.

Sort by article date, retaining the fixed masked position within a date. Among gaps between different dates, take the one closest to two-thirds of the 708 retained cases by count. Resolve an exact tie in favor of the earlier boundary.

| Partition | Inclusive article dates | Cases | Distinct articles |
|---|---|---:|---:|
| Calibration and penalty selection | 7 May 2011 – 16 August 2019 | 472 | 434 |
| Later evaluation | 19 August 2019 – 5 December 2022 | 236 | 206 |

The metadata check found no shared date or article across the split. It rechecked the earlier screen for duplicate normalized claims, duplicate normalized evidence and shared contiguous 12-word sequences. The absence of literal duplicates cannot rule out semantic similarities or repeated topics.

## What is trained

For each reader take two numbers, the natural logarithms of the yes and no probabilities relative to the remaining probability. Floor probabilities at 10⁻¹⁵ before taking logs. The input order is yes, no, maybe. In the source CSV those labels correspond respectively to supported (0), refuted (2) and insufficient information (1).

| Model | Frozen inputs | Role |
|---|---|---|
| FD | Fiorillo and BioDecision with supplied evidence | Primary, four features |
| F | Fiorillo only | Two features |
| D | BioDecision only | Two features |
| FDE | Both full readers plus BioDecision with evidence omitted | Six features |
| raw_pool | V12 equal-weight geometric pool of the two full readers | Primary reference |
| raw_F, raw_D, raw_empty | Corresponding original probability triples | Unadapted controls |
| training_prior | Earlier class frequencies, with half a count added per class | Constant control |

Use multinomial logistic regression with an intercept and an L2 penalty on standardized coefficients. For a feature vector x the class scores are b + Wx. Softmax maps them to three probabilities. Predict the largest, breaking a tie in yes, no, maybe order. Standardization uses only the current training prefix. Half a pseudo-observation for each class at the feature center stabilizes its intercept when a label is scarce. Minimize the summed negative log likelihood including those pseudo-observations divided by the observed training count, plus half the selected penalty times the squared coefficient norm. Serialize the equivalent coefficients and intercept for the original feature units.

The four rolling validation blocks start nearest 40%, 55%, 70% and 85% of the earlier panel, without splitting dates. Train each model on 189, 260, 330 or 401 older claims and validate on the immediately following 71, 70, 71 or 71 claims, respectively. Test penalties 0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3 and 1. Choose the lowest pooled validation log loss over those 283 cases for each model, favoring stronger regularization on ties. This schedules 144 fold fits and four final fits. Refit each model on all 472 earlier claims. No additional neural calls, calibration on future labels, model selection by later performance or test-time optimization are allowed.

## Separation of fitting and grading

1. First complete and verify the V12 HealthFC predictions. The new pipeline checks their seal, engine and input identities, both original probability files, the empty-context run and the geometric pool. It does not read the V12 graded summary.
2. During fitting, pin the protocol and split before reading reference labels. The source is one CSV. A byte scanner verifies its checksum and traverses the field boundaries. Only column 6 for the selected **earlier** source ordinals is decoded as a label. The result file records the fitted weights, training counts, cross-validation losses and their provenance.
3. Predict every later row under all nine policies. This process needs no label decoding. Save the private forecasts and a public digest binding them to the fit, dates and earlier V12 seal.
4. At grading, first reconstruct and verify the forecast archive. Then decode all selected reference codes and check each against the original V12 gold loader in the corresponding order. All 236 later cases contribute to every comparison. The stages share a filesystem and source CSV. This separation limits accidental use of future labels, without claiming an independent third-party blind evaluation.

## Metrics

Report confusion counts with true classes as rows, per-class recall, precision and F1, macro F1, balanced and ordinary accuracy, negative log likelihood and multiclass Brier score. For absent denominators use zero in class summaries. A separate 0.80 confidence gate reports retained answers and referrals. It does not change full-coverage accuracy.

For each policy, count paired corrections and losses against raw_pool. Give the two-sided exact McNemar probability using questions as units. Because an article may contribute several questions, also flip the sign of each article's total paired change and compute the exact two-sided probability over all sign assignments by integer convolution. For the primary FD comparison report percentile 95% intervals for accuracy and macro F1 changes from 10,000 paired resamples of the 206 articles, keeping all their questions together (seed 184287). Also compare FD to the earlier training prior. Secondary comparisons are descriptive. These analyses cannot control all possible time trends or dependencies between articles.

## Execution

Use the private V12 materials on the same computer. The first two commands use generated cases and metadata respectively. They never decode source labels. Complete the remaining steps only after the V12 HealthFC run has been sealed and verified.

~~~powershell
python -B scripts/v13_temporal.py selftest
python -B scripts/v13_temporal.py preflight
python -B scripts/v13_temporal.py fit
python -B scripts/v13_temporal.py predict
python -B scripts/v13_temporal.py score
python -B scripts/v13_temporal.py verify
python -B scripts/v13_temporal.py portable
~~~

Private files are under `.runtime/v13/temporal/`. Portable mode checks hashes, counts, confusion metrics and exact-test arithmetic using the public fit, seal and aggregate results. It does not require model weights or the CSV, and cannot reconstruct individual forecasts, bootstrap samples or neural outputs.
