# What moves the probability of “no”?

The [frozen BioASQ calibration model](v12_balance.md) takes a reader’s three scores and produces a probability of “no” for a binary question. This analysis uses only those scores, the fitted coefficients and sealed decisions. It explains the final calibration step. It cannot establish what evidence the reader used, whether an answer is correct or what causes a medical outcome.

## Two inputs determine the answer

Write $r=N/(N+Y)$ for the relative weight of no among definite answers and $m=M$ for the maybe score. Holding $r$ fixed while changing $m$ gives valid triples $(Y,N,M)=((1-r)(1-m),r(1-m),m)$. With $x=\operatorname{logit}(r)$ and $t=\operatorname{logit}(m)$, let $f(r,m)=\sigma(z)$.

$$
z=b+a x+c r+d|x|+g\left[t-\tfrac12\log(r(1-r))\right].
$$

Rounded coefficients are $b=1.093599$, $a=1.994924$, $c=-1.823992$, $d=-0.275218$ and $g=-1.542327$. Full precision is in the [aggregate file](v12_shap.json).

At fixed $r$, $\partial z/\partial t=g<0$. A larger maybe score always reduces the fitted probability of no. This behavior is specific to this binary calibration. At fixed $m$ and $x\ne0$,

$$
\frac{\partial z}{\partial x}
=a+c r(1-r)+d\,\operatorname{sign}(x)+g(r-\tfrac12)
\ \ge\ a-|c|/4-|d|-|g|/2
\ >\ 0.4925 .
$$

The absolute value creates a corner at $r=0.5$. Both one-sided derivatives obey the same bound. The probability therefore increases strictly with $r$ throughout the interior. The two cutoffs turn this continuous score into a binary decision.

## Exact interventional SHAP

Each of 472 replication rows is paired with all 500 development rows. Let $B$ be the average of $f(r_j,m_j)$ over the **paired** development inputs, $R$ the average of $f(r,m_j)$ and $M^*$ the average of $f(r_j,m)$. Evaluating all coalitions gives

$$
\phi_r=\tfrac12(R-B+f-M^*),\qquad
\phi_m=\tfrac12(M^*-B+f-R).
$$

The baseline was 25.20%. Mean absolute contributions were **33.33 percentage points for the no share** and **6.10 points for maybe**. Reconstruction $B+\phi_r+\phi_m=f$ had maximum absolute error $1.11\times10^{-16}$. The maximum absolute difference from sealed probabilities was $3.06\times10^{-16}$ or smaller.

| Decision cutoff | Predicted answer | Rows | Mean signed no-share contribution | Mean signed maybe contribution | Mean fitted probability of no |
|---|---|---:|---:|---:|---:|
| 0.30 | No | 137 | +55.91 pp | −6.88 pp | 74.22% |
| 0.30 | Yes | 335 | −23.06 pp | +2.73 pp | 4.87% |
| 0.50 | No | 108 | +63.95 pp | −5.35 pp | 83.80% |
| 0.50 | Yes | 364 | −19.15 pp | +1.51 pp | 7.56% |

A positive maybe contribution can occur when maybe is low compared with its background. The exact probability-scale interaction contrast $f-R-M^*+B$ averaged −11.48 points, with mean absolute magnitude 11.57 points. The off-diagonal SHAP interaction entry is half this contrast. The two contributions already divide the contrast equally. Despite an additive logit, the sigmoid and the empirical pairing of background inputs can produce a nonzero probability contrast. Crossed inputs may be uncommon in actual reader output.

## A one-point stress test

Move maybe by one percentage point in either direction, with $r$ fixed. Neither endpoint required clipping. At 0.30, **460/472 (97.46%)** decisions held throughout the interval. Decreasing maybe flipped five yes answers to no. Increasing it flipped seven no answers to yes. At 0.50, **466/472 (98.73%)** held throughout, with three changes in each direction. Monotonicity makes the endpoints sufficient. These rates measure decision stability only.

~~~sh
python -B scripts/v12_shap.py compute
python -B scripts/v12_shap.py verify
python -B scripts/v12_shap.py portable
~~~

Compute and verify use the archived probabilities and private prediction seal without answer keys. Portable checks the public arithmetic and derivative bound using the standard library, the two Python scripts and the aggregate file.
