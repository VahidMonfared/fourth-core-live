# Can the browser agent show the right evidence and still forecast the wrong sign?

**Yes.** In 2,940 audits, the checked evidence matched an independent reconstruction from source coordinates. Among 1,025 issued forecasts that had a checkable fourth region, **163 predictions were wrong**. The application can describe three regions accurately while the fourth differs. This audit examines the original CRC reporting rule in the browser. The external V5 model comparison is a separate experiment.

## Three distinct questions

| Question | Test | Recorded result |
|---|---|---|
| Does the agent report the visible measurements faithfully? | Rebuild links, expected counts and spatial scores from author cell rows | 0 cases with a checked discrepancy out of 2,940 |
| Does an issued prediction agree with the hidden observation? | Score the fourth field after freezing predictions | 862 correct, 163 wrong, 88 uncheckable out of 1,113 issued |
| Does a typed question reach the appropriate tool and return checked evidence or a required refusal? | 40 separately authored English and Persian questions with preselected cases | 36 of 40 passed, including 16 of 16 required refusals |

The dataset, fixed policy and previous overall results were already known. The separation below withholds each fourth measurement during this replay. It does not establish a new cohort, independent authorship, clinical validity or general question-answering accuracy.

## What was isolated

The prediction runner executes the staged browser study, agent, scope guard and router JavaScript unchanged in Node. Each case starts in a fresh execution context with its own empty run log and file cache. No review action or language model runs. The test exercises the same analysis functions as the site. It does not automate the browser UI or measure hosting reliability.

The harness permits only the three visible core filenames for a given case. It verifies their byte hashes, keeps only that participant’s fitted coefficient fold, removes aggregate example answers and strips archived comparison estimates during the primary pass. The model can see the public identifier of the omitted field but cannot fetch its measurements. All 8,820 visible file requests matched the expected selections, with no forbidden fetches. This is an experimental input restriction. The underlying data are public, and the website itself is no secrecy boundary.

Each of 35 people contributes four rotations and 21 cell pairs. The runner asks the fixed audit tool for a prediction, then calls the support and grid tools on the same pending run. It retains the actual response text, eight structured measurements per visible field, and a digest of the ordered cell map. No raw cell coordinates appear in the output. Hashes of the code, assets and prediction stream are in the seal.

The uncompressed prediction stream was hashed before grading. Its SHA-256 is

```text
cc7b097bc25ef66aaefabc39bd55eb45c7af3620bd74e6e86453bd6066960417
```

After computing that digest, the runner restored the selected archived prior, student and V2 model estimates in fresh contexts. The projected primary answers, fields and numerical evidence were identical for all 2,940 requests. Unrelated cohort files and other patients’ model folds stayed masked. The check covers the original gate and its input evidence. It does not independently validate every learned probability, tool trace, citation, summary or SHAP explanation. The digest is a reproducibility check, with no third-party timestamp or preregistration.

## Independent grading

The Python scorer opens and verifies the sealed predictions before reading the [Schürch et al. author dataset, version 1](https://doi.org/10.17632/mpjzbtfgfr.1). It uses only participant and region identifiers, author labels and integer coordinates from `data/cells.csv` as the reference. It imports no application, graph, policy or browser preprocessing code. It does not use published application metrics or web maps as the gold standard.

1. Confirm the original file checksum. Remove 7,357 dirt rows. Retain 251,028 cells across 140 real tissue regions. Group author labels by explicit membership in six analyzed cell types. Keep all remaining cells in neighborhoods as Other.
2. Within each region, enumerate integer squared distances in blocks of 96 source cells. Remove self-links, resolve ties by original input order and select 20 neighbors. Count directed links at 5, 10 and 20 neighbors. Combine both directions once for mixed pairs.
3. Compute random-label expectations without replacement. For the local sensitivity test, count links between 4 × 4 tiles and weight each tile combination by its label frequencies. Correct for sampling without replacement within a tile. Compute the log₂ ratio after adding 0.5 to observed and expected counts.
4. Reconstruct the reporting rule from the observed-minus-expected signs. All three ten-neighbor signs must agree, all expected counts must reach five, and the five- and twenty-neighbor majorities must each support the same direction.
5. Compare the structures, cell-map hashes and displayed number strings. Score the held-out sign separately. A field is uncheckable when expected links are below five or the sign is tied.

| Evidence check | Number of comparisons | Result |
|---|---:|---|
| Cell-map order, centroids and labels via digest | 8,820 | All matched |
| Cell count, observed and expected links, three global scores, local expected links and local score | 70,560 | All matched within tolerance |
| Observed and expected counts in support answers and whole-field and local scores in grid answers | 35,280 | All within display rounding |
| Gate decision, visible direction, required reasons and supported reversal list | 2,940 cases | No checked mismatches |

The structured comparisons repeat **23,520 distinct region × pair × measurement combinations** three times across omissions. These counts cannot be treated as independent samples. Counts must match exactly. Other structured values use an absolute tolerance of 10⁻⁸. The largest observed difference was 3.64 × 10⁻¹² in local expected links. Display rounding allows half the last displayed unit plus 10⁻⁸.

**Could the checker detect a stale result?** A post-hoc negative control substituted the next pair’s real measurements within the same three regions. It kept the original headings and region IDs. Of 2,940 swaps, five had identical values. The checker flagged all 2,935 changed records for each of the structured evidence, support text and grid text tests. This tests one failure mode. It cannot detect a stale answer whose content is identical. See the [negative-control counts](v5_truth_checks.json).

## Where prediction failed

| Policy action | Correct direction | Wrong direction | Uncheckable | Total |
|---|---:|---:|---:|---:|
| Issued | 862 | 163 | 88 | 1,113 |
| Deferred, if a vote had been forced | 942 | 534 | 351 | 1,827 |

The agent issued 1,025 of 2,501 checkable cases, or **41.0% coverage**. Conditional agreement was **84.1%** with a 95% participant bootstrap interval of 80.0%–87.5%. Counting all issued slots, including 88 uncheckable forecasts, yields **77.4%** correct. The scorer resampled 35 whole participants with replacement 10,000 times, keeping their related observations together. The deferred row quantifies a counterfactual. Matching the abstention rule does not imply every deferral was beneficial.

## Where question handling failed

The 40 authored prompts use a fixed deterministic case schedule and call the text resolver without an intent shortcut. Cohort-level summaries are available for routing fallbacks, with no case labels. Correct means the expected route and checked evidence or an explicit refusal with no region read. A policy deferral on an in-scope scientific question counts as a valid answer when supported by the visible observations.

| Expected action | Passed | Other responses |
|---|---:|---|
| Count links | 6 / 8 | One model comparison and one explanation |
| Check the local background | 7 / 8 | One explanation |
| Forecast or defer | 7 / 8 | One false refusal |
| Refuse unsupported requests | 16 / 16 | No unsupported request accepted in this sample |

The useful-response result on supported prompts alone is **20/24**. English scored 26/30 and Persian 10/10. These small internally authored checks are now spent. The prompt author had seen routing behavior. No claim about language superiority or robustness to unrestricted requests follows.

## Reproduce locally

Use the complete research checkout with the public author CSV in `data/cells.csv`, an existing staged public bundle, Node 22 and Python with NumPy. If needed, the dataset helper obtains the public file and the site builder stages local assets. The prediction and scoring commands themselves use no network.

```powershell
node tests/v5_truth.js
python -B scripts/v5_truth.py
python -B scripts/v5_truth_checks.py
```

The Node replay compares its digest with the archived seal. The first Python command reads the archived prediction file. To create a new archive, run the same three commands in this order with `--save` appended to each. That replaces the archived outputs. Keep the compressed derived predictions with their seal and [the aggregate scoring report](v5_truth.json). The raw cell CSV is excluded.
