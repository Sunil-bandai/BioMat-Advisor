# Ranking Method v0.2 (TOPSIS)

## What it does
Ranks candidate materials by how close each is to an imaginary "ideal" material and how far
from an imaginary "worst" material, using the user's weights.

## Steps
1. Build a matrix: one row per material, one column per criterion.
2. Vector-normalize each column (divide by the square root of the sum of squares).
3. Multiply each column by its normalized weight (weights sum to 1).
4. Ideal best = best weighted value per column. Ideal worst = worst weighted value per column.
5. Compute each material's Euclidean distance to the best (S+) and to the worst (S-).
6. Closeness = S- / (S+ + S-). Higher is better. Sort descending.

## Criteria and direction (agreed by all members)
| Criterion | Direction | Note |
|---|---|---|
| Strength (MPa) | benefit | Test type is recorded in strengthBasis |
| Elastic modulus (GPa) | cost | Simplification: lower means less stress shielding. Revisit with a cited bone value |
| Corrosion resistance (1-10) | benefit | Team score (scoring-rubric.md) |
| Biocompatibility (1-10) | benefit | Team score (scoring-rubric.md) |
| Cost tier (1-5) | cost | Team score, 1 = cheapest |

## Strength basis policy
Strength values from different tests (yield, flexural, compressive, ultimate-tensile) are not
the same quantity. The user may filter to one basis. Without a filter, a mixed ranking is
returned with a warning that the user can see.

## Hand-checked example
Two materials A and B, strength 3 and 4, cost tier 3 and 4, weights 3 and 1 (normalized 0.75 and 0.25):
normalized columns 0.6/0.8; weighted strength 0.45/0.60, weighted cost 0.15/0.20; ideal best (0.60, 0.15),
ideal worst (0.45, 0.20). A: S+ = 0.15, S- = 0.05, closeness 0.25. B: S+ = 0.05, S- = 0.15, closeness 0.75.
The unit test `test_hand_calculated_example` reproduces these numbers.

## Weight sensitivity
For each criterion with a weight above zero, the weight is multiplied by 0.5 and by 1.5 (one at a
time), the weights are re-normalized and the ranking is recomputed. With five active criteria that
is 10 scenarios. We report (a) in how many scenarios the top choice stays first and (b) each
material's best and worst rank across all scenarios.

What it shows: how much the result depends on the user's weights.
What it does not show: uncertainty in the data (measurement spread, subjective scores).

## Known limitations
- Closeness is relative to the candidates in the current ranking. It is not an absolute quality score.
- Adding or removing a candidate can change the order of the others (rank reversal).
- Three of five criteria are ordinal team scores, not measurements.
- The weights are the user's opinion.
- Modulus as a pure cost criterion is a simplification of the bone-matching goal.
