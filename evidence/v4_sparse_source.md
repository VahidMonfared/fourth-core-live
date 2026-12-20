# TONIC | Two observed fields and one held-out field

## Scope and selection

This is the exploratory three-field stress test in the [V4 availability amendment](v4_plan.md). It uses other participants in the same [TONIC MIBI archive](https://doi.org/10.5281/zenodo.14112853) described by [Greenwald, Nederlof and colleagues](https://doi.org/10.1038/s43018-026-01114-5). It evaluates how a frozen forecaster behaves with less spatial evidence. It does not test treatment response. The three-field and four-field groups have different sampling criteria and cannot isolate a causal effect of field count.

1. Intersect the manifest's generated fields with the public coordinate table. Require at least 22 cells in each measured field so the existing graph construction can check ties out to 20 neighbors. Never create fields by splitting a measured image.
2. Exclude all 37 people in the original primary-tumor development group and everyone with at least four usable fields in any one patient, tissue and timepoint combination. Verify exclusion against the actual four-field extension by patient identifier before assigning local ordinal keys.
3. Require exactly three qualifying measured fields from the same tissue identifier and timepoint. Within each person choose one eligible specimen in order of primary, baseline, pre_nivo and on_nivo. Resolve ties by ascending tissue identifier. Retain all three fields in ascending field-name order. No person contributes multiple tissues or timepoints.

## Observed selection counts

The manifest flagged 949 fields across 112 participants as generated. Of those fields, 271 had no rows in the coordinate table and one had fewer than 22 cells. The 677 usable fields represented 111 participants. Removing the 37 original participants and three additional four-field participants left 71. Among those, 35 had a three-field specimen at an allowed timepoint. The remainder did not enter the test.

| Timepoint | Qualifying three-field specimens | Participants retained after priority rule |
|---|---:|---:|
| primary | 9 | 9 |
| baseline | 15 | 15 |
| pre_nivo | 6 | 4 |
| on_nivo | 15 | 7 |
| **Total** | **45** | **35** |

The final set contains **105 fields with 352,331 cells**. Field sizes range from 249 to 11,687 cells. There are 1,575 candidate rows and 840 forecast slots under the eight-slot policy. These counts describe 35 participants in the original archive. The participants are disjoint from both other TONIC analysis groups. Treatment stage and sample composition vary across participants.

## How to reproduce

From the repository root, prepare the [TONIC inputs](external.md) using `scripts/external_fetch.py`, `scripts/external_prepare.py` and `scripts/tonic_extension.py`. Then run `python -B scripts/v4_sparse.py`. The script reads the primary coordinates in `data/external/centroids.csv.gz` and the remaining coordinates in `data/v4/measured.csv.gz`. It writes only `data/v4/sparse_features.csv.gz` and `data/v4/sparse_cells.txt` under the ignored data directory.

## Rotation design

Keep all measured cells in their original field. The public B, CD4T and CD8T labels supply the three lymphocyte groups. Cancer_1 through Cancer_3 form Tumor, and CAF plus Fibroblast form Stroma. Use the original TONIC mapping and graph calculation. Macrophages and other cells remain graph nodes but are outside the 15 unordered pairs. The rows follow the frozen pair order.

Each donor contributes three rotations. For each candidate, input columns hold the expected number of directed links, the log₂ observed-to-expected ratio with 0.5 added to each count, and the corresponding log₂ effect under a local 4 × 4 grid reference. These six features come entirely from two other fields at ten neighbors. The held-out field supplies only eligibility (at least five expected links and nonzero effect) and direction (positive versus nonpositive). Use all three rotations together when resampling a person. At eight selections per rotation each person contributes 24 slots. The preparation script neither estimates model parameters nor scores a forecast.

Preparation verifies that each visible field repeats identically in its two appearances. It reconstructs the held-out eligibility and direction from that region's appearances in the other rotations for a consistency check. A final readback tests exact equality of the cached numeric values. For evaluation, process each rotation independently so that another rotation of the same donor cannot supply information about the target field.
