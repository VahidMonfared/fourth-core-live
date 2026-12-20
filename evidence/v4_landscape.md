# Which spatial findings deserve a second look?

A scientist can check eight claims in a fourth tissue field. Given three already measured fields from the same donor, **which eight cell-type pairs are most likely to have enough evidence and show the predicted direction of enrichment or depletion?** Eight is a project design choice. Its usefulness in an actual review session remains untested.

## Why this matters for CCLI

[MD Anderson’s Center for Cellular Language Intelligence](https://www.mdanderson.org/research/departments-labs-institutes/programs-centers/center-for-cellular-language-intelligence/research.html) brings together spatial profiling, AI agents, 3D reconstruction and functional validation. A reusable agent should preserve the evidence needed for each kind of claim. For example, [Cho, Wang and colleagues, *Science* 2026, Fig. 2](https://pubmed.ncbi.nlm.nih.gov/42207882/) classified tertiary lymphoid structures across 12 cancer types using evidence about follicular dendritic cells and germinal centers. They checked representative assignments across assays on adjacent sections. A B-cell neighborhood can motivate that review. Its enrichment alone cannot establish maturation.

## What existing methods establish

| Primary work | Evidence | Question left open here |
|---|---|---|
| [Baker et al., *Nature Methods* 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9998272/) | A model of mouse spleen estimated that sampling over 7.5% of the assayed area gave an 80% chance of detecting significant CD4–CD8 adjacency. The threshold depends on that particular tissue and design. | Which pairs will retain adequate support in an unseen region of a heterogeneous tumor? |
| [PANORAMIC, *Bioinformatics* 2026, §§2.6 and 3.3](https://academic.oup.com/bioinformatics/article/42/8/btag546/8748712) | The method accounts for spatial uncertainty and repeated samples. Its colorectal example selected one core per patient and found 13 of 144 directional pairs differed by group at 25 μm after correction. | Can a pattern associated with a group predict the direction seen in another field of the same person? |
| [Genentech’s SpatialAgent, preprint v2](https://www.biorxiv.org/content/10.1101/2025.04.03.646459v2) | The agent plans tasks, retrieves tools and checks the claims it generates. | Will a verified claim survive a new measurement? This needs an outcome withheld from both the planner and its tools. |
| [Yuan et al., SP-Mind, ICML 2026](https://proceedings.mlr.press/v306/yuan26b.html) | SP-Bench evaluates 102 spatial proteomics tasks across 18 categories, spanning imaging and phenotype analysis. | How often will an agent choose the right case, use the correct evidence and wait for approval when the review budget is fixed? |

## Where the third dimension comes from

The [Human Tumor Atlas Network’s GAME3D center](https://humantumoratlas.org/center/hta203), with Linghua Wang as contact investigator, explicitly distinguishes its 2D and single-cell 3D atlas aims. The four fields in the current benchmark are **separate 2D regions within a donor**. Each has its own graph. Their order supplies no depth, alignment or continuity. They are repeated measurements for statistical purposes.

For a tissue volume, [Mo et al., *Nature* 2024, Fig. 4](https://pubmed.ncbi.nlm.nih.gov/39478210/) registered 48 serial spatial transcriptomics sections from 16 samples. For physical cell contacts, [Yapp et al., *Nature Methods* 2025](https://pubmed.ncbi.nlm.nih.gov/41023436/) used high-resolution volumetric imaging of membranes. A future 3D test should record depth, spacing, alignment quality and the resolution needed for the stated claim. It should withhold an entire volume or spatial block and check for repeated cells across section boundaries. Current scores describe associations between cell centers in a plane.

## What the benchmark can support

A targeted search of spatial sampling, multi-region colocalization, held-out neighborhood prediction and spatial agents found no published score using this exact three-to-one task, 15 candidate pairs, eight review slots and the same rule for missing evidence. The search cannot establish priority. Agent workflow benchmarks and [matched forecasting controls](world_results.md) answer different questions.

In the [archived melanoma test](world.json), two-step logistic regression had the highest observed yield, **456 of 576**. The direct model and a three-state count table each reached **452**, against **451** for the prespecified simple update. The direct model’s paired advantage over that update was **0.17 percentage points** with a 95% interval of **−1.22 to +1.39**. Requiring every pair to involve different cell types reduced the direct model to **367 of 576**. This matters when researchers are interested specifically in relationships across cell types.

These results now inform development. A new superiority claim would need a fresh blinded comparison with the same region selection, pair definitions, access restrictions and review capacity. Score correct, wrong and unsupported forecasts separately, resample donors together with all their fields, and evaluate evidence handling and expert approval independently of the forecast. Whether researchers actually save time or make better decisions needs a human study.
