# BioASQ 13b | What does the first page of evidence leave out?

## A retrospective four-batch check

Score all 82 yes/no questions in the [golden-enriched mirror](https://huggingface.co/datasets/ssswwwxxx/bioasq-13b-golden/tree/b27b8b791b77d2f044d03beb200d8cfcc08677fc) for BioASQ 13b. Use the batch numbers in the four original source filenames. Preserve the [screened 152-question result](v13_external.md). Sixty-six of the 82 questions are also in that study. This experiment deliberately restores 16 questions excluded under its overlap rules, so earlier publication overlaps are possible. These are not 82 independent new questions.

The source was released after the challenge. The enriched snippets can include supporting information added later. Neither equality with competition-time evidence nor absence from pretraining is established. [Kim et al., Table 3](https://ceur-ws.org/Vol-4038/paper_25.pdf#page=6) give four batch macro F1 scores for five DMIS systems in the competition. Include all five rows for historical context. Report the unweighted mean of their four printed scores as a descriptive summary. **No formal ranking, significance versus those systems, competition result or full task score is implied.** Prompts and compute differ. No prediction from that paper is an input. [BioASQ dataset credit](v12_external.md).

## Three views, two local readers

For 57 of the 82 questions, the head reading hits the 300-word cap. Test whether two other views of the supplied snippets improve the same two frozen readers. There is no online search, model training, threshold selection, or full-document retrieval. This follow-up was designed after the screened experiment. The only data initially decoded are the allowed question, evidence and provenance columns. A separate scorer accesses exact answers after verification of the receipt.

Remove exact duplicates after whitespace cleanup. Each view has a cap of 300 whitespace-separated words. View H uses release order. View R applies a within-question BM25 ranking to snippets using unique question terms, lowercased alphanumeric tokens of at least two characters after the short fixed stop list in the script, k1 = 1.2, b = .75 and log(1 + (n − df + .5)/(df + .5)) as term weights. Allow only one snippet per publication in the first ranked sweep, then add the remaining snippets in rank order. View T starts at the other end of the supplied list and reverses snippet order without reversing the words. Distinct paths can still deliver identical texts. Count them separately as fixed views.

Use the same Fiorillo and BioDecision readers as in the screened study. For each question and reader-view combination let z = log[p(yes)/p(no)]. Predict yes only if the sum of z over included combinations is positive. The primary averages both readers and all three views. Compare against both readers on H alone, the corresponding R-only and T-only pairs, H+R, both single readers on H, and each reader across all three views. Re-run all calls. Show the separate macro F1 of each batch and macro F1 after pooling all 82. Report the exact paired two-sided accuracy test against H alone as exploratory. Expose gains and regressions. Count every question, even when evidence is inconclusive.

Board energy is scoped to the Fiorillo batch groups and BioDecision request windows. Timing and energy exclude loading, the host system and between-request cooling for BioDecision. These are separate hardware counters. Do not infer API cost or total system energy. The projection, inputs and outputs stay private.

## Commands

With the V12 mirror and local models in place, run the following sequentially. Only the f and d steps need the GPU. They use separate processes. The data-free verification command is portable.

~~~powershell
foreach ($step in 'stage','f','d','predict','score','verify','portable') {
  python -B scripts/v13_batches.py $step
  if ($LASTEXITCODE) { throw $step }
}
~~~
