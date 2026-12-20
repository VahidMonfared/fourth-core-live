# How costly is missing “no”?

This is a **post hoc** error analysis. The first-panel score and the replication summary, including low recall for “no”, were known before this idea was formulated. Preserve the original three-output replication as the primary result. These secondary results cannot establish performance on untouched data.

Use only the frozen standalone Fiorillo probabilities from the two BioASQ runs. For the two published answer choices, compare the ratio p(no) / (p(no) + p(yes)) to a cutoff. The baseline cutoff is 0.5. Select one cutoff on the first 500 items by maximizing the mean of the yes and no recall rates. Consider the 99 cutoffs .01 through .99, break ties by proximity to .50 then smaller cutoff. Predict no if the score meets or exceeds the cutoff. Do not optimize overall accuracy, examine the second panel’s threshold curve, fit on individual second-panel labels, or apply binary cutoffs to PubMedQA.

Record the cutoff and blinded decisions on the 472 before grading that policy. Report the original and revised accuracy, per-class recall and precision, balanced accuracy and macro F1. Count corrections and losses. The disagreement queue flags items that change when priorities change. Count baseline errors it captures. Nobody reviewed those items. No labels are replaced. An independently sampled, adjudicated set would be needed to confirm any benefit.
