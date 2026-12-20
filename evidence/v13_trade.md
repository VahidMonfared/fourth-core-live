# When would missing a “maybe” change the choice of model?

A four-answer accuracy difference can hide large opposing effects. In the [matched comparison](v13_international.md), Qwen 3.7 Plus correctly identified 254 yes, 153 no and 1 maybe. Fourth Core V9 identified 251, 142 and 11. Qwen gained 14 definite answers and gave back ten mixed answers. On this benchmark the net difference was four in Qwen’s favor.

![Class-mix sensitivity and the cost of missing mixed findings](v13_trade.png)

## Change only the value of a missed reference class

Let a wrong answer cost one point when the reference is yes or no, and w points when the reference is maybe. All 500 questions count. For each fixed reader with Y, N and M correct in the three classes, the cost is

    (276 − Y) + (169 − N) + w × (55 − M).

V9 loses 52 + 44w points. At w = 1 it loses 96, exactly the number of mistakes. This is a post hoc sensitivity analysis. No clinical harm weights were estimated, and no model changed its decisions. It does not distinguish the two wrong alternatives for a given reference class. The reported result remains the unweighted 404/500.

| Comparator | Comparator cost minus V9 cost | When V9 has lower cost |
|---|---:|---:|
| Qwen 3.7 Plus | −14 + 10w | w > 7/5 |
| Ten-reader plurality vote | −12 + 7w | w > 12/7 |
| GPT-OSS 20B | 33 − 4w | w < 33/4 |

Intersecting the ten strict inequalities gives **7/5 < w < 33/4**. Including the vote narrows that to **12/7 < w < 33/4**. Equality means a tie. At w = 2, V9 loses 140 points and the best alternative loses 142. Above 8.25, GPT-OSS 20B has the lower cost. The plurality result is retrospective. It requires ten models and does not count as a deployable output from our local system.

## Change only the mix of reference answers

Let q be any three nonnegative class shares summing to one. Assuming the observed within-class recalls r stay constant, expected accuracy is the dot product q · r. To find a reader’s winning region, start with the entire triangle and retain only points satisfying q · (r − s) ≥ 0 for every alternative s. Vertices and intersections use rational arithmetic. The script checks every vertex against all readers and checks that region areas sum to the whole triangle. Six of the twelve candidates have a positive-area region. Corners and edges can have ties.

At the empirical mix, the ten-reader plurality vote leads. At equal class weight the estimate is balanced accuracy, where V9 leads. The largest possible gap to the best candidate at any mixture equals the largest within-class recall shortfall. V9 and DeepSeek V4 Flash tie for the smallest worst gap, 4/55 (7.27 percentage points). This describes these counts under hypothetical class shift. It is not a guarantee on a new dataset. Sample uncertainty remains, especially with only 55 mixed labels.

[Full weights and vertices](v13_trade.json) · [Paired uncertainty](v13_international_f1.json) · [Vector figure](v13_trade.pdf)

Replay the exact calculation with `python -B scripts/v13_trade.py portable`. Render the figure with `python -B scripts/v13_figure.py` and check the independent implementation with `node tests/v13-cost.js`.
