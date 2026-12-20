# Which words changed a tool decision?

Open **Run P18**, expand **Why this tool?** beneath the answer and choose **local**. Removing this word changes the predicted label and the selected action from a local background check to a refusal. The preview never executes the proposed alternative. This is a selected example of sensitivity to phrasing. The browser has no reason to change the evidence already measured.

## An auditable attribution

The V8 text model gives a score to each class. Subtract the runner-up's coefficients from the winning class's coefficients and multiply by the same transformed features used for classification. Divide each term equally among its occurrences. An adjacent word pair shares its contribution equally between the two positions. Character terms stay with their own word. The sum over all positions reconstructs the model margin. The display shows up to six positions. A positive contribution supports the winning class over the runner-up. A negative contribution favors the runner-up.

Selecting a word removes that occurrence in the normalized text and recomputes all features, the label and the rule-based action. Deleting words can change normalization and adjacent word features. A large attribution need not change the label. This is an exact linear decomposition followed by a separate perturbation test. The [spatial SHAP analysis](v4_results.md) answers a different question.

## Post hoc audit of 4,045 individual deletions

We examined all 161 originally successful case-tool requests from the 180 intended cases on the final panel. Results are conditional on success. For each prompt, we delete every normalized word position once, compare with its intact plan and restore the text. We never execute the altered actions or load patient fields. Both the margin identity to 10⁻¹⁰ and reproduction of the original action are required.

| Group | Requests | Positions | Label changes after deleting the top contributor | Action changes after deleting the top contributor | Requests with any action change |
|---|---:|---:|---:|---:|---:|
| English | 94 | 2,237 | 3 | 2 | 5 |
| Persian | 67 | 1,808 | 3 | 1 | 5 |
| Total | 161 | 4,045 | 6 | 3 | 10 |

If one position were chosen uniformly within each request, the expected numbers of label and action changes would be 0.94 and 1.10 respectively. These are exact averages over all deletions, with one vote per prompt. Targeting the largest signed contributor exposed all six requests with a possible label change and only three of the ten with a possible action change. This difference matters when a policy also uses explicit rules. Testing just the classifier would miss some of the controller's sensitivities.

Deleting a word can change meaning or break a patient selector. We check the proposed action only, without re-resolving selectors, rescoring the scientific answer or claiming semantic invariance. No new ground truth is assigned to edited text. The full model and evaluation sets remained frozen. Run `node tests/v8_words.js` after the static build to verify [the aggregate](v8_words.json).
