# Fourth cohort | Tietscher breast IMC

## Independent specimens

[Tietscher et al., Nature Communications 14, 98 (2023)](https://doi.org/10.1038/s41467-022-35238-w) studied primary breast tumors collected in Germany with PATH. Figure 1 and the [published methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC9822999/) describe 12 independent patient samples imaged with Hyperion imaging mass cytometry. The source investigators selected 1 × 1 mm regions using an immunofluorescence prescan, including additional sites with tertiary lymphoid structures (TLS). They measured 77 regions per panel. The protein and RNA panels used paired consecutive sections aligned at the same sites. We use **only the protein panel** and count each site once.

The source is a separate study from CRC CODEX, TONIC breast MIBI and PUCH melanoma IMC. Study provenance supports independence. There was no cross-study identity linkage. The unit for inference is the person, with four correlated rotations per person. The cohort is small and selected for particular immune environments. It supports testing spatial forecasts conditional on the authors' published segmentation and phenotyping. It cannot establish clinical performance or generalizability to unselected patients.

## Source and reproduction

Use [Sandra Tietscher's open Zenodo release 4911135](https://doi.org/10.5281/zenodo.4911135), listed as [CC BY 4.0 in the NLM catalog](https://datasetcatalog.nlm.nih.gov/dataset?q=0002144827). Cite the authors, dataset and paper when reusing these derived results. The adapter selects fields, filters cells and harmonizes labels.

```powershell
python -B scripts/fourth.py --fetch
python -B scripts/fourth.py
```

The first command retrieves two files under ignored `data/fourth/` and verifies their original byte counts and SHA-256 hashes. The second repeats quality checks offline. These commands report sample and cell counts only. Neither fits models nor evaluates predictions.

| File | Bytes | SHA-256 of original bytes |
|---|---:|---|
| Protein_panel_ROI_info.csv | 9,735 | `4bd99fc9ed10527971dfca75a2516e04ca176ab2ade559f7f2022d0595f183e8` |
| Protein_panel_singlecell_metadata.csv | 118,812,470 | `0803b112e741d1cadbe136522e5f237784d2f15549f087023536ab09f7161716` |

## Selection fixed before scoring

1. Match the two tables by sample, ROI and protein-panel image number. All 77 image counts agree. The original table contains 428,349 rows. Keep the 424,703 cells flagged `include=TRUE`. The 3,646 excluded rows have missing subtype annotations.
2. Count real fields within each sample. Three patients have five fields, four have six, four have seven and one has ten. Use the first four zero-padded ROI names in ascending order per patient, with no filtering by cell composition, TLS or prediction targets. This selects **48 regions, 12 people and 270,526 cells**. The remaining 29 regions are outside this benchmark.
3. Use floating-point `Center_X` and `Center_Y` in native image coordinates. Preserve source row order for distance ties. Cells per selected field range from 2,127 to 7,924. Coordinates are finite and unique within fields. Build graphs separately for each measured field. There is no tiling to create replicate fields.
4. Retain all 48 regions including six with no annotated B cells. Keep the original hidden-field support rule. The 48 fields give 720 candidate forecasts on 15 pairs and 384 slots at eight per field. These are dependent observations within 12 donors.

The selected regions include 33 with TLS label `no`, six with `pre` and nine with `yes`. The 77-field source contains 58, ten and nine respectively. Thus the deterministic first-four rule retains all nine `yes` regions and can overrepresent these sites. This composition is a limitation, and the label is never passed to the forecaster.

## Label crosswalk

| Published cell_subtype | Harmonized group | Selected cells |
|---|---|---:|
| B_cell | B | 9,302 |
| CD4, CD4_PD1 | CD4 | 17,769 |
| CD8, CD8_PD1 | CD8 | 15,021 |
| tumor, tumor_Ki67, tumor_apoptotic, tumor_hypoxic | Tumor | 128,333 |
| fibroblast | Stroma | 29,982 |
| All other included subtypes | Other | 70,119 |

The source uses the broad class `stroma` for immune cells too. We therefore use fibroblasts alone as the stromal proxy, consistent with the fibroblast-based TONIC mapping. This narrower definition can shift transfer performance. Treg, T_AllHigh, NK, dendritic, endothelial, plasma, neutrophil, undefined stromal and generic myeloid cells remain as Other in every graph. The myeloid category lacks a specific macrophage annotation.

The adapter in scripts/fourth.py exposes `fields()` and `rotations()`. It reuses the third-cohort helpers for field ordering and rotation construction. Keys in memory are local ordinal identifiers. The 21-pair compatibility table has an empty macrophage category. Remove all six macrophage pairs before ranking the 15 common pairs. No source IDs or raw tables are bundled with the report.
