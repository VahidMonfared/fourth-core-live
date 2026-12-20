# Does the frozen rule transfer to a second cancer and imaging platform?

**The rule selected 1,461 of 2,489 scorable questions in the breast cancer cohort. Of those selected, 1,358 had the correct direction in the fourth region (92.95%).** A vote on every scorable question was correct 83.17% of the time. The 9.78 percentage point difference came with lower coverage. Both methods make the same prediction on any question selected by the rule.

![Transfer of the three-region rule and differences by cell pair](external.png)

## Who and what was tested

The source analysis studied 35 patients with colorectal cancer using CODEX. This external test used a separate cohort, the [public TONIC MIBI release by Greenwald, Nederlof and colleagues](https://doi.org/10.5281/zenodo.14112853). The [study](https://doi.org/10.1038/s43018-026-01114-5) examined people with metastatic triple-negative breast cancer. We used archived **primary** tumor samples only. Each field was a real, separately acquired region from the authors' tissue microarrays. No image was divided to make additional samples.

The [public analysis files](https://zenodo.org/records/14112853) contain 1,984,723 annotated cells across 678 fields. The [final article](https://pmc.ncbi.nlm.nih.gov/articles/PMC13262111/) used a response-defined subset with 620 fields. Our analysis used the public archive's imaging and study metadata without any response label. It does not reproduce the article's treatment-response analysis.

- The metadata join yielded 227 imaged primary fields from 64 people, one tissue identifier per person. Of these, 8 people had one field, 9 had two, 10 had three, 24 had four, 3 had five and 10 had six.
- The minimum of four fields left **37 people with 171 available regions**. The first four field names in ascending order per person yielded 148 regions and 465,693 cells. Each field was hidden once, yielding 148 × 21 = 3,108 attempts. All four rotations and all pairs from a person stay together in the bootstrap.
- B, CD4 T and CD8 T labels remain separate. Three macrophage classes and three cancer classes become two broad groups. Fibroblast and CAF together approximate the CRC stroma category. Remaining cells stay in the graph under Other. Matching the [updated public labels](https://doi.org/10.5281/zenodo.17065908) to all 654,647 primary cells by field and cell label gave zero changes in the harmonized groups, including 111,484 renamed fibroblast or CAF labels. This check compares cell annotations only.

## The coverage trade-off

The [analysis plan](external_plan.md) fixed selection and mapping before external scoring. We reused the existing 10-neighbor graph and checks at 5 and 20 neighbors. For each pair, we ask whether there are more or fewer directed neighbor links than expected after random reassignment of cell types within a region. The rule reports only if all three visible signs agree, each visible region has at least five expected links and a majority at both alternative scales agrees. A hidden region is scorable if its expected count is at least five and its effect is nonzero. Hidden measurements enter only when evaluating a prediction.

| External analysis | Correct / scorable selections | Directional agreement | Coverage of scorable questions |
|---|---:|---:|---:|
| Vote on all scorable questions | 2,070 / 2,489 | 83.17% | 100% |
| Frozen rule | 1,358 / 1,461 | 92.95% | 58.70% |
| Rule on unlike cell types only | 870 / 970 | 89.69% | 52.89% |
| Rule excluding pairs containing stroma | 912 / 966 | 94.41% | 58.69% |
| Rule using the last four fields by name | 1,336 / 1,440 | 92.78% | 57.60% |

The frozen rule issued 1,530 reports. Of these, 103 had the opposite direction and 69 were unscorable. Counting all 1,530 in the denominator gives **88.76% correct and scorable**. The three engineering goals were met in this external subset. The original CRC analysis still missed its 85% accuracy target, reaching 84.10%.

The 95% percentile intervals from 5,000 paired whole-person resamples were 91.48–94.30% for selected agreement, 54.36–62.83% for scorable coverage and +7.59 to +12.10 percentage points for the difference versus voting. These intervals reflect sampled people conditional on the observed regions, annotation mapping and source fit. The effective number of independent people is at most 37.

**The aggregate conceals failures.** All five scorable B-cell–macrophage reports had the wrong direction, out of nine issued. Such a small count cannot establish a general biological effect. The [complete pair table](external_pairs.csv) shows how rarely some pairs passed. Large, consistent tumor–tumor counts contribute heavily to the pooled result.

## Secondary test at the same review capacity

All fitted components used only CRC observations. The fusion model uses the original standardized logistic regression with C = 0.05. The support model uses C = 0.1 to estimate the chance that a question will be scorable. Each selects eight of 21 cell pairs per hidden field using three visible regions. The joint score multiplies estimated support by sign confidence. The pair-only comparator uses smoothed CRC rates for both quantities. No TONIC labels were used for training or threshold selection.

| Selection rule | Correct and scorable / 1,184 issued | Yield | Unscorable |
|---|---:|---:|---:|
| Absolute vote margin | 874 | 73.82% | 260 |
| Fusion confidence | 861 | 72.72% | 294 |
| Pair confidence × pair support | 1,044 | 88.18% | 94 |
| Fusion confidence × predicted support | 1,064 | 89.86% | 73 |

Compared with ranking on fusion confidence alone, the joint score found 203 additional correct and scorable claims at fixed review capacity. The paired difference was +17.15 points (95% interval +13.68 to +20.86). The strongest simple comparator narrowed that advantage to 20 claims, +1.69 points (−0.08 to +3.46). Without selection, fusion had 86.02% sign accuracy versus 86.06% for the pair prior. The evidence supports accounting for whether a claim can actually be checked. It leaves open whether a learned ranker adds value beyond simple pair rates.

These retrospective results concern the direction of a spatial statistic in selected samples. They do not establish cellular mechanisms, treatment benefit, comparative performance on random biopsies or clinical validity.

## Reproduce

Run at repository root after preparing the CRC rotations. PyTorch is imported for shared feature code. The external script disables CUDA. The two Zenodo range requests for named archive members are split into resumable chunks totaling about 1.76 GB. The local extraction streams the 4.39 GB expanded cell table and keeps only primary-field coordinates and annotations. The optional newer-release cross-check adds 6.7 MB.

```powershell
python scripts/external_fetch.py
python scripts/external_prepare.py
python scripts/external.py
python scripts/external_verify.py
python scripts/external_figure.py
```

The aggregate [scores and intervals](external.json), [annotation check](external_versions.json) and vector figure require no raw files for viewing. Both downloads check the expected byte ranges and the scripts validate content hashes. Source data remain under the ignored local data directory. Credit the public TONIC authors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for these derived aggregates and state that region selection, cell grouping, graph analysis and scoring are new analyses.
