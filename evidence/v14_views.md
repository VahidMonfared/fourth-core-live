# Fourth Core V14 · evidence interventions

Use only masked PubMedQA development and test abstracts. The historical test set has been used before, so the experiment is exploratory. Keep the previous release intact. This stage is label-free and uses the pinned V9 canonical adapter and calibration on the local GPU. No free-form text is generated.

Prefer results, else the last eligible section. Omit conclusion, interpretation and answer headings. Split on sentence boundaries and contrast pivots. Discard duplicates and fragments with fewer than four words. Rank by query term recall (60%) and within-word trigram recall (40%). Read four versions with the same header. Read the best span, everything else, the best competing span and all eligible spans. The alternative rewards relevance (70%), different negation status (20%) and distinct vocabulary (10%). Empty passages are question-only and marked explicitly. A contrast cue is not a determination of logical contradiction. This measures sensitivity of a reader to evidence removal, not biological causality.

Private caches store only response vectors, auxiliary features and per-group cost checks. Use a separate development-only learner. Seal forecasts before grading. Energy integrates GPU board telemetry for the inference groups only, excluding preparation and any earlier readers. Report the overhead even if the intervention fails. No cloud energy or system-wide energy inference.

## Measurements
