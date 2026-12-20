# If the original reports stay, what is worth reviewing next?

**Keep every original decision. Offer the reviewer a separate queue of deferred cases.** On the original colorectal cohort this found 144 additional verifiable successes at the cost of 182 extra reviews. On independent breast tumor data it found 106 at the cost of 135. Both datasets had already been examined when this [exploratory analysis was designed](preserve_plan.md).

The reporting rule is unchanged. In a second pass, a deferred pair becomes a review candidate only when both its ensemble checkability estimate and its direction confidence reach 80%. We do not replace existing answers or reinterpret a deferral as automatic authorization. The extra queue uses predictions trained without the person under review. No parameter was learned in the breast tumor cohort.

| Study and review policy | Slots | Correct | Wrong | Uncheckable | Agreement among checked | Coverage | Correct per slot |
|---|---:|---:|---:|---:|---:|---:|---:|
| CRC original | 1,113 | 862 | 163 | 88 | 84.10% | 40.98% | 77.45% |
| CRC with extra queue | 1,295 | 1,006 | 179 | 110 | 84.89% | 47.38% | 77.68% |
| CRC with equal extra slots by visible margin | 1,295 | 981 | 181 | 133 | 84.42% | 46.46% | 75.75% |
| TONIC original | 1,530 | 1,358 | 103 | 69 | 92.95% | 58.70% | 88.76% |
| TONIC with extra queue | 1,665 | 1,464 | 111 | 90 | 92.95% | 63.28% | 87.93% |
| TONIC with equal extra slots by visible margin | 1,665 | 1,413 | 111 | 141 | 92.72% | 61.23% | 84.86% |

## Where did the difference come from?

The comparator fills the same number of extra slots in **each hidden region**, sorting deferred pairs by the absolute median visible log ratio and predicting the vote. All original reports appear on both sides. The comparison tests the whole selection-and-prediction policy.

- **CRC** gained 25 correct calls over that equal-capacity comparator, with two fewer wrong and 23 fewer uncheckable. Yield difference +1.93 percentage points, 95% patient bootstrap interval +0.43 to +3.62.
- **TONIC** gained 51 correct calls over that comparator. Both policies made 111 wrong calls. The entire net gain came from 51 fewer uncheckable slots. Yield difference +3.06 points, interval +1.88 to +4.42.
- **Against stopping after the original reports**, coverage rose by 6.40 and 4.58 percentage points, respectively. With additional reviews, wrong reports increased by 16 and 8. In TONIC yield fell by 0.83 points (interval −1.68 to −0.12) despite similar checked agreement. Additional reach costs reviewer time.

The original score cutoffs cannot be compared by presenting only the better-looking subset. On the 90% sensitivity rule, the CRC addition scored 29/29 correct, while TONIC scored 9/11. These are small, correlated sets. The simpler three-field update at 80% added 121 correct, 12 wrong and 12 uncheckable in CRC and 70, 7 and 18 in TONIC at different capacities. All settings, including the empty 90% simple-CRC queue, are in the [aggregate results](preserve.json). No future performance guarantee follows.

Use 5,000 paired whole-person bootstrap draws with fitted predictions fixed. No multiplicity adjustment or correction for prior study exploration. The evidence is retrospective. A fresh prospective cohort would be needed for confirmation. To reproduce, run `python scripts/preserve.py` after V2 and external data preparation. In the web demo the extra-queue label is advisory. The original human review action stays in place.
