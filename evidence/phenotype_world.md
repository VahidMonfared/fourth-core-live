# How well do published neighborhood features rank the same patients?

**The simplest serious competitor was cell composition.** It correctly ranked 285 of 306 possible CLR–DII patient pairs. Adding spatial contacts raised this to 290. The difference in ROC AUC was +0.016, with a paired 95% interval from −0.020 to +0.065. These 35 patients provide little evidence that the added spatial features outperform composition alone.

![Leave-one-patient-out rankings alongside the repeated-holdout sensitivity](phenotype_world.png)

This exploratory analysis asks whether a model can discriminate Crohn’s-like lymphoid reaction (CLR) from diffuse inflammatory infiltration (DII) on four selected tissue cores per person. Its endpoint differs from predicting whether enrichment in three regions will repeat in a fourth. The [comparison plan](phenotype_world_plan.md) was written after the original project results were available and before the new fits.

## Same 35 patients, same held-out person

Each row below is a **local estimate**. All four regions from one patient were held out together. The remaining 34 supplied classifier training data. The positive class was CLR for all models, including weaker ones.

| Features and logistic model | ROC AUC (95% interval) | Balanced accuracy | Brier score ↓ |
|---|---:|---:|---:|
| Composition and contacts, L2 | 0.948 (0.853–1.000) | 88.4% | 0.102 |
| Composition, L2 | 0.931 (0.833–0.993) | 85.6% | 0.113 |
| Ten neighborhoods refitted per fold, L2 | 0.882 (0.732–1.000) | 88.4% | 0.140 |
| Ten supplied neighborhoods, L2 | 0.817 (0.641–0.961) | 85.8% | 0.174 |
| Composition and contacts after masking, L2 | 0.918 (0.804–0.993) | 82.7% | 0.120 |
| Within-neighborhood functional markers, L2 | 0.670 (0.480–0.850) | 65.7% | 0.254 |
| Within-neighborhood functional markers, nested L1 | 0.484 (0.281–0.673) | 37.1% | 0.282 |
| Global functional markers, nested L1 | 0.333 (0.150–0.526) | 25.8% | 0.283 |

**A strong spatial comparator.** Schürch and colleagues represented each cell by the composition of a ten-cell window. We reconstructed that step using a cell and nine nearest neighbors from its own spot, including the original 29 labels. In each fold we learned ten cluster centers using only the 34 training patients. For each patient we summarized the square-root cluster fractions by their mean and standard deviation across cores. Keeping all ten clusters avoids guessing which new cluster corresponds to a published annotation. The classifier and aggregation are our adaptations. Refitted neighborhoods tied the combined model on balanced accuracy. The combined model’s AUC advantage of +0.065 had an interval of −0.039 to +0.190.

**A more comparable tissue mask.** The original functional analysis deliberately excluded follicle and artifact neighborhoods. Applying these exclusions to our combined model and rebuilding the graphs left 236,802 cells. With the same L2 classifier, this yielded an AUC difference of +0.248 (0.065 to 0.444) over local functional markers. The inputs still differ. The marker model counts all 240,861 cells in the selected neighborhoods in its local denominators, while our model also removes 4,059 individually labeled artifacts. These methods measure different signals, pool regions differently and share the original sampling design.

## Why the validation protocol changes the answer

The nested L1 fit retained **zero** features in 16 of 35 global-marker folds and 7 of 35 local-marker folds. Leaving out a CLR patient leaves 16 CLR among 34 training patients. Leaving out a DII patient leaves 17. With no marker selected, the first model therefore tends to give its held-out CLR case a lower score than the second model gives its held-out DII case. Pooling the resulting ranks can push AUC below chance. This [known evaluation bias](https://pmc.ncbi.nlm.nih.gov/articles/PMC2211509/) makes the two sparse results especially unsuitable for claims against the published method.

The [post hoc check](phenotype_world_holdout_plan.md) fits each model to ten CLR and ten DII patients, then computes a single AUC among seven CLR and eight DII patients scored by the same model. The 100 splits overlap. Their distribution describes variation with patient selection. Training size and the class ratio also change, so the check cannot isolate a single cause.

| Model | Mean test AUC | 10th–90th percentiles across splits | Fits selecting zero markers |
|---|---:|---:|---:|
| Composition and contacts, L2 | 0.9014 | 0.768–1.000 | — |
| Composition and contacts after masking, L2 | 0.8725 | 0.750–0.982 | — |
| Within-neighborhood markers, L2 | 0.7357 | 0.625–0.839 | — |
| Within-neighborhood markers, nested L1 | 0.6062 | 0.500–0.786 | 33/100 |
| Global markers, nested L1 | 0.5875 | 0.500–0.752 | 42/100 |

The marker models improved under this protocol. The difference between local and global L1 marker features narrowed from 0.1503 to 0.0187 AUC. Changing the classifier on local markers yielded a larger shift than changing the marker representation. The composition-only model was evaluated in the original comparison and was outside this five-model sensitivity check.

## What was reconstructed

[Schürch et al., Cell, Fig. 6F and STAR Methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC7479520/) compared marker frequencies pooled over regions with frequencies computed within each cellular neighborhood. We inspected the [public author archive](https://github.com/nolanlab/NeighborhoodCoordination/blob/master/paper_submission.zip) and reconstructed both representations from the [original study table](https://data.mendeley.com/datasets/mpjzbtfgfr/1).

* The classification notebook records 12 global and 95 local variables. Its intermediate feature tables were absent from the archive. The differential enrichment notebook contains multiple feature definitions. Its restricted list uses PD-1, Ki-67 and ICOS for CD4, CD8, regulatory T cells and CD68+CD163+ macrophages. We used the source binary indicators directly and verified that all 12 × 8 combinations yielded 95 varying columns. One was constant, the ICOS-positive macrophage marker in smooth muscle. Four missing patient–neighborhood combinations received zero frequencies before logging.
* Raw neighborhood identifiers 0, 2, 3, 4, 6, 7, 8 and 9 contribute marker counts. Raw 0 corresponds to the published T-cell neighborhood. Raw 1 represents excluded artifacts. Raw 5 is follicle. For local features the denominator is every cell in the relevant patient and neighborhood. The global denominator is every cell from that patient, following the notebook’s patient-count variable. We computed the natural logarithm of each frequency plus 0.001. Matching dimensions cannot prove exact identity with the missing original tables.
* The source used R glmnet, 1,000 repeated holdouts and internal three-fold selection of the L1 penalty. We preserved its 50-value penalty grid and used Python liblinear with training-only scaling and stratified inner folds. The approximate mapping is C = 1/(training size × penalty). Intercept scaling of 100 reduces the intercept penalty. CLR direction remains fixed throughout. Our balanced L2 analyses use the original project’s C = 0.1. All classification thresholds are 0.50.
* The released neighborhood assignments were built across the entire cohort. Marker analyses, supplied neighborhood frequencies and the additional tissue mask inherit that unsupervised exposure to held-out tissue. Refitting the clustering removes that exposure at the neighborhood step. All rows rely on upstream source annotations. The original study intentionally targeted lymphoid structures in CLR cases. Removing follicle-labeled cells cannot recreate a random biopsy or identify diffuse regions unambiguously. See the sampling analysis.

## Which published scores address this question?

A targeted search for Schürch CODEX, CLR, DII, patient-level prediction, leave-one-patient-out and ROC AUC found the following reference points. This search cannot establish a worldwide best result.

| Primary source | Published evaluation | Interpretation |
|---|---|---|
| [Schürch et al., Cell, Fig. 6F](https://pmc.ncbi.nlm.nih.gov/articles/PMC7479520/) | ROC curves from repeated patient holdouts with 20 training patients and 15 test patients | Source of the feature comparison. We have not assigned a numeric AUC to a plotted curve. |
| [Bhadury et al., bioRxiv preprint](https://pubmed.ncbi.nlm.nih.gov/42999117/) | Recurrent neighborhoods achieved patient-level AUC 0.794 under nested leave-one-patient-out prediction | Closest verified patient-level numerical reference. The feature extraction and model selection differ. No paired comparison is available. |
| [S³-CIMA, Fig. 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC10500029/) | Eleven patients were held out for testing and 24 used for training and validation. The model scores multicell inputs. | Patient separation is useful, but accuracy on sampled multicell inputs differs from a single AUC over 35 patients. |
| [CytoCommunity, Nature Methods, Fig. 5a](https://www.nature.com/articles/s41592-023-02124-2) | Image-label AUC 0.791 for CytoCommunity and 0.808 for SPACE-GM | The outcome is measured over images. |
| [SpaCEy, Nature Communications](https://www.nature.com/articles/s41467-026-77924-z) | Test precision–recall AUC 0.846 ± 0.026 across five seeds with a fixed patient-stratified split | The metric, split and source of variation differ. |

## Reproduction and uncertainty

**Extension after the first 100 splits.** We kept the same training and test sizes and extended the sequence to 1,000 splits, adding composition alone. The first 100 memberships and previous scores reproduced. Mean test AUC was 0.9041 for composition and contacts and 0.8659 for composition alone. The combined model ranked an average of 2.14 additional CLR–DII pairs correctly out of 56. It improved on 658 splits, tied on 165 and declined on 177. The central 80% of the combined scores spanned 0.804 to 1.000. The same 35 people recur in the splits. These figures measure sensitivity to training choices and give no independent sample size increase. [Extended results](thousand.json).

![Change in correct rankings across 1,000 splits](thousand.png)

Run the following after the original phenotype analysis, using the pinned research environment.

```text
python scripts/phenotype_world.py
python scripts/phenotype_world_holdout.py
python scripts/phenotype_world_figure.py
python scripts/thousand.py
python scripts/thousand_figure.py
```

The patient scores and penalties, metrics and paired differences, holdout split membership and AUCs, split summary and vector plot are available for review. The classification and differential enrichment notebooks were inspected as text only. The archive SHA-256 was `1f9f045ab021bf9a38b5fdd9d1e2746b2751cdbefeb9ac04ff967bc7e2eaed96`.

Intervals resample patients within groups 5,000 times on fixed held-out scores. The same draws were used across methods. They omit training variation, differences in annotation, tissue selection and multiplicity. No external cohort has tested this endpoint here. A claim of superiority would need new patients with comparable sampling and independent adjudication.
