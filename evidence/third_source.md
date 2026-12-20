# Third cohort | PUCH melanoma imaging mass cytometry

## Acquisition and independence

[Xiao, Guo, Cui and colleagues, Communications Medicine 2, 131 (2022)](https://doi.org/10.1038/s43856-022-00197-2) studied baseline melanoma tissue from Peking University Cancer Hospital and Institute. The [published methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC9587266/) describe 55 pretreatment specimens, of which 26 satisfied the imaging requirements. The study acquired separate tumor-core and invasive-margin regions by Hyperion imaging mass cytometry following pathologist review of H&E sections. Quality control retained 59 tumor-core and 99 invasive-margin regions. The public table comprises 662,266 segmented cells from 158 regions and 26 sample identifiers.

This is a separate study from the colorectal CODEX and breast MIBI datasets. Every selected field was acquired by the source investigators. Each qualifying specimen supplies four real regions. The adapter does not split a slide or mix treatment timepoints. The study used its own joint cell phenotyping pipeline. Hiding a region in this benchmark tests transfer conditional on those supplied annotations, without rerunning segmentation or annotation on three regions.

## Selection fixed before scoring

1. Verify the two archive members and retain only the coordinate, region and cell-class fields needed for the study. Use neither response nor survival to define a question.
2. Join `sample_id` from the cell table to `sampleROI2` in the quality-control list. The former omits the F suffix immediately before `_ROI` for 108 names. Restoring the suffix gives a one-to-one match for all 158 region keys without collisions. Each prefix before `_ROI` identifies the contributing specimen. The 26 prefixes agree with the study's one baseline specimen per participant.
3. Require four or more distinct quality-controlled regions per specimen. Three specimens have two fields and five have three, leaving **18 people**. Choose the first four field names per specimen in ascending string order, matching the TONIC convention. Numeric suffixes are sorted lexicographically, so ROI10 precedes ROI2. This fixed selection is a reproducible convenience sample. It can favor some locations and is not guaranteed to balance core and margin.
4. Retain **72 measured regions with 297,778 cells**. Of these regions, 50 are invasive margin and 22 are tumor core. Counts range from 901 to 10,761 cells per region. All selected coordinates are finite, with no repeated coordinate pair within a field. Use the two components of `Position` in the source image coordinate system as floating-point values. There is no rounding or conversion to micrometers. Nearest-neighbor distances are evaluated separately within each region.

## Common cell types

| Source label | Working class | Selected cells |
|---|---|---:|
| B cells | B | 8,974 |
| CD4 T cells | CD4 | 8,607 |
| CD8 T cells | CD8 | 11,644 |
| Four tumor subclasses | Tumor | 116,704 |
| Five stromal subclasses | Stroma | 76,793 |
| Six myeloid subclasses, regulatory and double-positive T cells | Other | 75,056 |

The six MC categories indicate heterogeneous myeloid phenotypes. They do not supply the same macrophage label used in the other studies. All myeloid cells therefore remain in the neighborhood graph as Other. The **five supported groups define 15 unordered pairs including same-type pairs**. Keep the original 21-pair layout only when a previously fitted model needs matching feature columns. Remove all six pairs involving Mac **before ranking, thresholding or counting attempted questions**. Zero expected counts on these placeholders represent an unsupported class and convey no evidence of biological absence. For a like-for-like cross-cohort comparison, apply the same panel restriction to every cohort.

Each region takes its turn as the hidden region. The resulting 72 × 15 = 1,080 candidate questions are correlated within individuals. Inferential resampling should retain all questions from the same person together. Eighteen contributing people limit the precision of estimates. These data support a study of spatial repeatability across selected regions. The adapter has no clinical outcome target.

## Reproduce the cohort audit

Run `python -B scripts/third.py --fetch` from the project root to retrieve the input tables and inspect cohort counts. With the files already cached, `python -B scripts/third.py` performs the same checks offline. The [public Zenodo deposit](https://doi.org/10.5281/zenodo.6838169) is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Xiao and colleagues for the measurements. The group mapping, field selection and rotation design are adaptations.

Only two named entries of `Melanoma_code_data.zip` are downloaded by range, totaling about 51.5 MB. Files remain in the ignored `data/third/` directory. The downloader checks archive offsets, member names, CRC-32 and SHA-256. The input checksums are fixed in third.py.

- `data/input/sc_data.csv` supplies the two-dimensional positions and source cell types.
- `data/input/meta/ROI_meta_afterQC.csv` supplies the region list, QC flags and anatomical compartment.

`fields()` returns the 72 local ordinal region keys and their coordinate and class arrays. `rotations()` uses those same arrays with the existing graph and decision functions. The command-line audit does not calculate forecasts, select models or evaluate their performance.
