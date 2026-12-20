# Why a PubMedQA answer can be hard to recover

**The reference label can reflect information withheld from the reader.** In the reasoning-required task, the reader receives a question and the abstract with its conclusion removed. During annotation, one reader could also see that conclusion. The other could not. Matching initial labels were accepted. The two readers discussed disagreements and discarded unresolved cases. This gives the conclusion a route into the final decision. It does not establish which individual questions require it. [Jin et al., Algorithm 1](https://aclanthology.org/D19-1259.pdf#page=3)

## How much did the readers agree?

On the 500 retained test questions, the reader with the conclusion matched the final label on 452 (90.4%). The reader without it matched on 390 (78.0%). Both helped form the consensus. The 12.4 percentage point difference mixes reader identity, access to the conclusion and adjudication. [Table 4](https://aclanthology.org/D19-1259.pdf#page=7) and the [authors’ evaluation script](https://github.com/pubmedqa/pubmedqa/blob/master/get_human_performance.py#L15-L32) compare each initial decision with that consensus.

**A bound derived from the published figures.** Any initial disagreement implies at least one reader differed from the final label. Any matching pair was accepted as given. The disagreement count is therefore the union of the readers’ 48 and 110 mismatches. Depending on their overlap, **110–158 of 500** initial decisions differed between readers (22.0–31.6%). This range describes the two original readers under different conditions. It supplies neither a label-error rate nor a ceiling on model accuracy.

## What “maybe” means

A study can support a claim under one condition and contradict it under another. A question can also combine several interventions with different results. Both qualify for *maybe* under [Appendix C](https://aclanthology.org/D19-1259.pdf#page=11). Keep this answer separate from the agent’s decision to request review. Low confidence alone says nothing about whether the study reported mixed findings.

[Sheokand et al., IEEE Access, 2025](https://doi.org/10.1109/ACCESS.2025.3561693) report difficulties with *maybe* in their model experiments. A [later audit by Nananukul and Kejriwal, preprint, p. 18](https://arxiv.org/pdf/2611.00460#page=18) found recurring disagreements over whether qualified findings warrant *yes* or *maybe*. The audit lacked independent clinician adjudication. Models can share mistakes.

**Next check.** On fresh articles, randomize conclusion access across independent reviewers. Record their initial answers, supporting passages and whether results differ across subgroups or endpoints. Freeze the model’s context-only predictions first. Report human disagreement, model errors and review requests separately. This literature review assigns no cause to individual V12 errors.
