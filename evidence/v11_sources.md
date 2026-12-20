# PubMedQA comparisons that can be checked

**The official leaderboard lists 82.0% for GPT-4 with Medprompt. It was last updated on 28 April 2024.** The [dataset authors’ table](https://pubmedqa.github.io/) establishes a historical reference. It cannot establish a current world record.

[Jin et al., §§3–5](https://aclanthology.org/D19-1259.pdf) define the reasoning-required task. Give the reader a question and the abstract context, withhold the conclusion, and score yes, no or maybe on all 500 official test IDs. The [official evaluator](https://github.com/pubmedqa/pubmedqa/blob/master/evaluation.py) requires exactly that set and reports accuracy and macro F1. One item changes accuracy by 0.2 percentage points. A model that missed all 55 maybes could still get 89% if every other answer were correct.

## Ten comparisons at the question level

[Nananukul and Kejriwal, Table 3](https://arxiv.org/pdf/2611.00460#page=9) report a 14-model evaluation. The [pinned August 2026 archive](https://doi.org/10.5281/zenodo.21736710) contains ten original multiple-choice runs. Use all ten available models, without filling the missing four from the paper. The [authors’ aggregate results](https://github.com/navapatn/medical-qa-llm-evaluation/blob/e135bcbf12f1ee1caeef72aff52649bf440976e4/derived/main_accuracy_by_model.csv) place Qwen 3.7 Plus at 81.6%, Qwen 3.5 9B and Llama 4 Maverick at 80.8%, and GPT-5.6 Luna at 78.0%.

The local grader checks the prediction seal before opening either the official key or archived records. It reproduces the [authors’ retry precedence](https://github.com/navapatn/medical-qa-llm-evaluation/blob/e135bcbf12f1ee1caeef72aff52649bf440976e4/code/analysis12/build_12model.py), requires an exact 500-ID match per model and checks every published count. The original reader expected a dataset prefix in each ID and halted on zero matches. The corrected loader uses the archive’s separate dataset field and bare numeric PubMed IDs. It checks every expected option against the official key and every correctness flag against the parsed answer, then compares the flags with two frozen local policies. The prediction seals and tests were unchanged. A win means only the local policy was correct. Losses count the reverse. Two-sided exact McNemar tests use only discordant pairs. Holm adjustment covers all 20 comparisons.

Matching questions controls the selection of items. The prompts, model training, decoding, dates and costs still differ. The archive provides historical API responses. These are neither fresh API runs nor estimates of commercial inference energy. [Table 5](https://arxiv.org/pdf/2611.00460#page=18) separately reports 42 PubMedQA items missed by all twelve systems in that analysis. Shared failure warrants review. It does not establish that the key is wrong.

## External reference points

| Report | Accuracy | What the authors evaluated |
|---|---:|---|
| [Nori et al., Table 5](https://arxiv.org/pdf/2303.13375#page=10) | 75.2% | Released GPT-4, zero examples. The same table gives 74.4% with five examples and 80.4% for the distinct base model without examples. |
| [Luo et al., Tables 5 and 11](https://arxiv.org/pdf/2210.10341#page=10) | 81.0% | Fine-tuned BioGPT-Large, 1.5B. The smaller BioGPT scored 78.2%. |
| [Singhal et al., Nature Medicine](https://www.nature.com/articles/s41591-024-03423-7) | 81.8% | Med-PaLM 2 with development-selected prompting and eleven-way self-consistency. The corresponding single run scored 79.8%. |
| [Nori et al., §4 and Table 1](https://arxiv.org/pdf/2311.16452#page=12) | 82.0% | GPT-4 Medprompt used five retrieved demonstrations and five calls with shuffled answer options. The earlier GPT-4 table resolves the later report’s inconsistent baseline shot label. |
| [Jev in Medicine, Table 2 and Supplement S1](https://arxiv.org/pdf/2609.34024#page=13) | 78.4% / 78.2% | Jev 1.13 and GPT-6 Sol with medium reasoning. The authors explicitly verified the official IDs and retained headings while withholding conclusions. |

Other high figures deserve separate treatment. The [MedGemma 1.5 report, Table 3](https://arxiv.org/pdf/2604.05081#page=6) lists Gemini 3 Pro at **82.2%** and Flash at **80.8%**. The [earlier evaluation](https://pmc.ncbi.nlm.nih.gov/articles/PMC13668717/) lists 500 items, but the newer table does not identify each test ID. [MDTeamGPT, ACL Findings 2026, §4 and Table 1](https://aclanthology.org/2026.findings-acl.1427.pdf#page=7) reports **84.4% ± 0.8** across five GPT-4 Turbo runs with training-derived memory. The paper does not specify the exact 500 IDs. The [EMR preprint, Table 1 and Appendices A and C](https://arxiv.org/pdf/2609.15161#page=7) reports **83.5% with Qwen3-8B and 93.4% with GPT-4o** on the official 500. Its general agent templates leave the precise PubMedQA abstract fields unclear. These reports provide context, without a verified paired ranking.

## Reproduction and exposure

* [Fiorillo v0.5](https://huggingface.co/johanneli/fiorillo-v0.5) reports 79.6% for its Qwen3-4B specialist and discloses repeated test use. [BioDecision v2 4B](https://huggingface.co/lighteternal/biodecision-v2-4b) is a research-use alternative with developer-reported 78.2% accuracy and 0.596 macro F1 on 500 screened items.
* [Microsoft’s reference workflow](https://github.com/microsoft/BioGPT/tree/main/examples/QA-PubMedQA) uses fold zero, Moses tokenization, FastBPE, generation and label extraction. A restricted three-label readout from the [published weights](https://huggingface.co/microsoft/BioGPT-Large-PubMedQA) is a different procedure. Calibration on the reader’s original training examples cannot supply independent validation.
* Test reuse, unknown pretraining exposure and [retrieval of the source article](https://arxiv.org/pdf/2606.05241#page=14) can inflate scores. Keep article search outside the benchmark. Reserve fresh, independently adjudicated abstracts for a generalization claim.

For a full replay, place the [CC BY 4.0 archive from Nananukul and Kejriwal](https://doi.org/10.5281/zenodo.21736710) at `.runtime/v11/peers/zenodo-deposit.zip` alongside the private, sealed evaluation inputs. The pinned ZIP SHA-256 is `41426a0ebbe547edb1d0c2b8a23e9074dcf78434abb3adc82f6bf4c4045d4dc1`. Run `python -B scripts/v11_peers.py score` after sealing. The public `python -B scripts/v11_peers.py portable` checks the aggregate arithmetic and adjusted probabilities without reopening any item-level records.
