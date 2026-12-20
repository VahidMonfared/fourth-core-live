# Do the frozen binary thresholds carry over?

This is an exploratory replay of the [180 historical BioASQ 11b questions](v9_more_plan.md). The original reader results were known. These are different questions from the 500 that trained the [calibration model](v12_balance.md) and the 472 used for the prior replication. The historical panel is from the same source, so this is a consistency check. Exposure during earlier language model training cannot be excluded.

## Freeze and screen

Use the unchanged canonical Fiorillo probability stream. Verify its source, order, run seal, shard hashes and earlier votes. Read the locked four-term logistic head and its original coefficients. No refitting, new cutoff search, abstention or text-feature selection is allowed. Compare 0.30 calibrated against 0.16 raw for the recall-oriented rule and 0.50 calibrated against 0.50 raw for the conventional rule. Raw means the no score divided by the sum of the no and yes scores. The earlier three-way votes allow a maybe response and are unsuitable as a binary control.

Reconstruct source identity without decoding answers. Check the full publication set from all listed documents and all snippet citations, including sources beyond the 300-word limit. Compare IDs, normalized questions, normalized contexts and contiguous 12-token windows over the question followed by the supplied evidence. Normalize with Unicode NFKC, case folding and word tokenization. Recheck explicit answer markers. Screen against all 500 calibration rows and separately within the evaluation panel. Count each diagnostic independently. The clean analysis excludes **both** members of every internal collision as well as all cross-panel collisions and flagged markers. Excluding a row involves no decision or label. This conservative screen can remove genuine questions on a shared article. It cannot detect every paraphrase.

## Paired checks

Report both the complete panel and the clean subset, with overall accuracy, balanced accuracy, per-class recall and precision, macro F1, binary Brier score and log loss. Use two-sided exact McNemar tests for each comparison. For the complete panel also account for linked questions by grouping all connected rows sharing a publication, question, context or 12-token window. Under the paired exchangeability null, swap the competing rules together within each group. Compute the exact probability of an absolute change at least as large as observed by enumerating counts of signed sums. Independent singleton groups give the ordinary exact paired test.

Apply Holm adjustment to the two prespecified group-aware comparisons within each complete panel. The clean subset is a sensitivity analysis and can substantially overlap the complete panel. It does not provide another independent trial. The tests do not adjust for earlier exploration in the project.

## Replay

~~~sh
python -B scripts/v12_echo.py predict
python -B scripts/v12_echo.py score
python -B scripts/v12_echo.py verify
python -B scripts/v12_echo.py portable
~~~

Predictions and group membership stay private. The public lock pins their hash together with the protocol, reader provenance and calibration model. Grading reconstructs these values before decoding only the selected BioASQ answers. The standard-library portable check recomputes the metrics and tests from aggregate counts, without recovering individual answers.

An optional separate replay accepts an explicit trailing argument `external` on each command. It requires the existing V12 external prediction seal and matching reader stream. It writes separate output names and leaves original predictions intact. Only that optional grade requires PyArrow and the corresponding BioASQ archives. The optional experiment is separate from the historical replay.
