# What does the abstract say about the question?

This optional baseline extracts 24 English text features from one question and its abstract. It uses the Python standard library. It fits no vocabulary, reads no labels and makes no model calls. The downstream classifier learns how much weight to give each feature.

The extractor uses sections headed RESULTS or FINDINGS, including compound headings. It falls back to the last eligible nonempty section. It skips headings that identify conclusions, answers or interpretations.

| Features | Count | What they record |
|---|---:|---|
| Question wording | 4 | Negation, comparison, higher and lower direction words |
| Result wording | 7 | Higher, lower, null or similar findings, association or significance language, hedging, uncertainty and contrast |
| Statistical patterns | 6 | Reported p-values below or at least 0.05, confidence interval mentions, intervals including or excluding the null, and mixed statistical cues |
| Question matching | 7 | Fraction of distinct question terms found anywhere and in the best matching sentence, plus null, signal, uncertainty and two direction cues in that sentence |

Matching ignores common words and breaks ties by first occurrence. With no shared terms the matched cues are zero. A short negation check suppresses some directional and significance terms. Direction describes wording. A lower result can be beneficial or harmful.

The p-value parser counts a comparison only when it resolves which side of 0.05 applies. For example, “p < 0.10” leaves that open. Interval checks require a recognized nearby effect measure. Ratios use one as the null and differences use zero. Mixed cues may describe different outcomes. The extractor cannot determine study quality, causal effects or whether two reported estimates actually conflict.

The synthetic checks run with **python -B scripts/v11_text.py**. All 500 unlabeled development inputs returned 24 finite values between zero and one. Every column varied and reversing the processing order reproduced each row. These checks establish stable extraction only. Predictive value requires a separate comparison on held-out data.
