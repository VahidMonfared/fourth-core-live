# Can a local evidence gate transfer better?

This is an exploratory reuse of the MultiVerS HealthVer test panels. Earlier weak transfer motivated the design. The new gate uses no test answers or prevalence. It predicts whether the supplied document lacks a support or contradiction annotation. An absent annotation need not imply that the article is scientifically irrelevant.

Take the existing 180 and 74 assignments. Recover document and claim identities from projected source fields and verify both index hashes. Exclude HealthVer training pairs matching either panel on document ID, normalized claim, normalized abstract or any contiguous 12-token window of claim plus abstract. Normalize via NFKC, case folding and word tokenization. Deduplicate by normalized text pairs and take at most 1,200 by deterministic hash order.

Fit one standardized ridge logistic gate with C = 0.25 on the same 13 lexical features as the V9 sufficiency experiment. Inverse document frequencies come only from retained training documents. Keep the V12 three-view support head fixed. Given missing probability u and conditional support probability v, the primary predicts the largest of (1−u)v, (1−u)(1−v), u. A diagnostic hard gate chooses missing at u ≥ 0.50 and otherwise uses v ≥ 0.50 for support. Compare both with the previously sealed V12 layer model. No new encoder runs or fitting on evaluation outcomes.

Report exact accuracy counts, macro F1, per-class precision and recall, and grouped two-sided paired tests. Exchange competing predictions together within connected sets sharing a normalized claim or document. Results are descriptive and unadjusted. The 74 assignments share claims and must not be interpreted as 74 independent trials.

~~~sh
python -B scripts/v12_domain.py predict
python -B scripts/v12_domain.py score
python -B scripts/v12_domain.py portable
~~~

Prediction pins the protocol and private calls before grading. Only the grading stage decodes test annotations. Portable checks aggregate arithmetic using the standard library and the script, protocol and two public JSON files. No evaluation text or private predictions are published.
