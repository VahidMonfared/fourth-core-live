# Additional HealthVer claim–abstract pairs

This is a small holdout within the same published HealthVer test source as [V9](v9_more_plan.md). The question is whether a frozen verifier transfers to previously unused claims and previously unused supplied documents. Each claim is evaluated separately against every eligible associated abstract. This changes the weighting relative to V9, which selected a single abstract per claim.

## Selection before grading

* Verify the pinned HealthVer MultiVerS and SciFact archives. Project the claim ID, text and document references from the source claim files using byte patterns specific to those revisions. No evidence annotations, prediction outputs or class frequencies enter selection.
* Reproduce V9's 180 selected claim IDs and their single chosen documents. Check the assignment digest and the supplied texts. Order the remaining 50 claims by increasing SHA-256 of `FourthCore-184287/healthver/` plus the decimal claim ID. Within each claim order the assigned documents by the same rule with a slash and the document ID appended.
* Reconstruct the earlier gate training subset using SciFact claim and abstract text only. From 809 training claims, exclude 77 with multiple citations and 240 sharing a development document. Check for overlaps with both earlier evaluation panels. The resulting 492 examples span 307 documents.
* Reject a pair if the assigned HealthVer document was used in V9. Then check for an identical normalized claim, identical normalized abstract or a shared consecutive 12-word abstract window against the 180 HealthVer, 276 SciFact evaluation and 492 SciFact training pairs. Use Unicode NFKC, case folding and word runs. Strip the fixed V9 prompt from old inputs. Document IDs are source-specific, so cross-source checks use text. Record only the first rejection reason.
* Of 186 assignments, 104 reused a prior document and 8 more matched prior text. The remaining 74 distinct pairs involve 34 claims and 51 documents. The retained texts are full claims and abstract sentences joined in source order, without a prompt, title, ID, reference annotation or length cap. Report any subsequent model-side truncation separately.

## Interpretation

Group all pairs connected by identical normalized claim or shared document, including transitive links. There are 22 components, the largest containing 12 pairs. Use common draws of entire clusters for paired uncertainty estimates. Large groups and the small cluster count make intervals sensitive to resampling. Claims with more eligible documents contribute more to pair-level accuracy. The exclusion of reused documents may shift subject matter and class balance. Disjoint text checks cannot rule out paraphrases, related documents or exposure in model training.

Report this panel separately. A support annotation maps to yes, contradiction to no and no annotated evidence for this claim in this abstract to maybe. Insufficient evidence concerns this pairing only. This is an exploratory supplied-document study. It does not assess retrieval, measure performance on the full HealthVer benchmark or give clinical advice.

## Reproduction and credit

Prepare the local archives and earlier blind inputs using the V9 runbook. Run `python -B scripts/v12_holdout.py stage` and check the selection with `python -B scripts/v12_holdout.py verify`. The reader consumes `data/v12/inputs/holdout.json`, a JSON list of two-string arrays in claim, abstract order. The public `results/v12_holdout_lock.json` contains counts and digests. The grading process verifies its predictions and then calls `gold()`. This function requires the holdout input hash in `results/v12_nli_seal.json`, replays selection and returns labels and clusters of zero-based row indices in memory.

Use these data locally for noncommercial research. Share aggregate results only. Credit [Sarrouti et al., HealthVer](https://aclanthology.org/2021.findings-emnlp.297/), [Wadden et al., MultiVerS](https://aclanthology.org/2022.findings-naacl.6/), the [processed dataset card](https://huggingface.co/datasets/dwadden/healthver_entailment/blob/main/README.md) listing [CC BY-NC 2.0](https://creativecommons.org/licenses/by-nc/2.0/), and [Wadden et al., SciFact](https://aclanthology.org/2020.emnlp-main.609/).
