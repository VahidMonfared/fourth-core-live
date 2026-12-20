# Can changing only the three class weights reach 90%?

The target is **450 correct answers out of all 500 official PubMedQA questions**. This diagnostic asks how many could possibly be correct if we kept the recorded score triples and changed only the three class weights. It evaluates the V9 discount rule, V10 pooled rule and, when available, V9 multiview separately.

For each row with scores $(y,n,m)$, the rule picks the largest of $w_y y$, $w_n n$ and $w_m m$. The three nonnegative weights are shared by all questions. At least one weight must be positive. This includes changing the relative cost of “maybe” by any fixed factor and adding constant class biases to log scores.

**How to read the result.** If an upper bound is below 450, no such fixed weighting of that particular set of score triples can reach 90%. A bound of 450 or higher leaves the question open. Equality receives credit whenever the reference class is among the tied winners, even if a real tie-breaking rule would select a different class. The calculation also relaxes rounding in favor of the reference. Both choices can only increase the bound.

This is a retrospective use of the labels to rule out a family of changes. The script returns no weighting, candidate predictions, identifiers or per-question outcomes. Its bound cannot be presented as achieved accuracy. It says nothing about other readers, new evidence, question-dependent weights, combinations of the three systems or the accuracy of a subset selected for review.

## Why the search covers every fixed weighting

Every stored component is strictly positive. If a class weight is zero, that class cannot win. Replacing zero weights by sufficiently small positive values preserves all previous winners on this finite dataset. We can therefore divide by the yes weight and write the three weighted scores as $(y,tn,sm)$, where $t,s>0$.

For each row define

$$
a=y/n,\qquad b=y/m,\qquad c=n/m.
$$

The reference class earns credit exactly under the following simultaneous conditions.

| Reference | First condition | Second condition |
|---|---|---|
| Yes | $t\le a$ | $s\le b$ |
| No | $t\ge a$ | $s\le tc$ |
| Maybe | $s\ge b$ | $s\ge tc$ |

First consider weights that credit no “maybe” reference. Lowering $s$ cannot remove any credited yes or no. In the small-$s$ limit only the comparisons with $a$ matter. This is the first one-dimensional sweep.

Now fix any $t$ and suppose at least one “maybe” reference earns credit. Lower $s$ to the largest value of $\max(b_i,t c_i)$ among the credited “maybe” rows. All those rows remain credited and more definite answers might become correct. Some credited row $j$ must now attain equality. Write its three ratios as $(A,B,C)$. Since $A=B/C$, this boundary consists of two pieces.

| Boundary | Yes earns credit if | No earns credit if | Maybe earns credit if |
|---|---|---|---|
| $s=B$, $t\le A$ | $b\ge B$ and $t\le a$ | $t\ge\max(a,B/c)$ | $b\le B$ and $t\le B/c$ |
| $s=tC$, $t\ge A$ | $t\le\min(a,b/C)$ | $c\ge C$ and $t\ge a$ | $c\le C$ and $t\ge b/C$ |

On each piece the remaining conditions are upper or lower limits on one positive variable. Drop limits that cannot hold anywhere on the piece. Sort both lists, then count the initial upper limits and every possible gain at a lower limit. An upper limit expires only after its endpoint, so an equality satisfies both directions. The implementation reports only the largest count over the initial sweep and the two pieces for each “maybe” row. At no point does it need a grid of candidate class weights.

With $N$ questions and $M$ inconclusive references, the algorithm uses $O((M+1)N\log N)$ comparisons and $O(N)$ working storage. The count is exact for the relaxed, tie-favorable problem and is an upper bound for the original decision problem.

## Numerical and logical checks

* **Rounding.** The scorer reads each stored number as a decimal. It expands the probability interval one binary64 step in each direction and checks inclusion of both the exact decimal and its binary64 representation. At the smallest positive subnormal the lower endpoint remains positive. For each row, use the upper endpoint for the reference and the lower endpoints for the alternatives. This preserves every original credited winner for every weighting. All ratio comparisons after expansion use exact fractions. The scope is multiplication in real arithmetic, excluding numerical failures such as overflow or underflow in an implementation.
* **Pairwise checks.** For each class pair, drop all constraints except their direct comparison. Give every reference in the omitted class automatic credit. The joint ceiling must be at most each of these three weaker upper bounds. Individually feasible comparisons can conflict when enforced together.
* **Synthetic checks.** A three-row cyclic example admits all three answers under each pairwise test but at most two under any joint weighting. An independent enumerator checks 72 seeded small problems at intersections of the comparison lines. Separate checks cover tied scores, empty reference classes and outward rounding.

## Run and interpret

Use Python 3.10 or later with assertions enabled. The synthetic and portable checks use only the standard library.

~~~sh
python scripts/v10_ceiling.py selftest
python scripts/v10_ceiling.py score
python scripts/v10_ceiling.py portable
~~~

Run the score stage only in the private research workspace after the intended streams have been sealed. It verifies both required prediction files against their existing seals and includes the multiview model when both its predictions and seal are present. It checks the official key against the original V9 digest, then verifies the established hashed question order. The V9 score module requires the local NumPy environment. No inference runs. A different result cannot overwrite an existing aggregate.

The public file is `results/v10_ceiling.json`. Each entry in `models` contains the joint upper count, its fraction of 500, three weaker pairwise ceilings, a flag indicating whether 450 is ruled out, the minimum additional correct answers needed beyond the bound, and source digests. A shortfall of zero makes no claim about feasibility. The portable stage checks the receipt, script digest, field set, count arithmetic and pairwise inequalities. It cannot independently reconstruct the upper bounds without private vectors and reference labels.
