# @step-wise/mathematics-grading

Grade interpreted expressions and equations using the computer algebra system in `@step-wise/cas`. The package produces serializable field reports for `@step-wise/grading`. It has no rendering dependency.

Import `FieldGradeReport` and `GradingNote` from this package to type consumers of the grading results. These are the shared report types defined by `@step-wise/grading`.


## Grading an answer

Both `gradeExpression` and `gradeEquation` accept the submitted and expected domain values and optional grading settings. Their default comparison is mathematical equivalence. Supply a function from `expressionComparisons` or `equationComparisons`, a CAS equality options object, or a custom comparison function to change the acceptance criteria.

```ts
import { gradeFields } from '@step-wise/grading'
import { gradeExpression, expressionRequirements } from '@step-wise/mathematics-grading'

const { isFraction, simplifiedFractionNumbers, simplifiedFractionFactors } = expressionRequirements

function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeExpression(answer, expected, {
			prerequisites: [isFraction],
			requirements: [simplifiedFractionNumbers],
			noteChecks: [simplifiedFractionFactors],
		}),
	})
}
```

The grading order is as follows.

1. Evaluate prerequisites in their specified order. Return the first failed check.
2. Compare the answer with the solution. On failure, return the first applicable diagnostic or a bare incorrect verdict.
3. Evaluate the requirements in their specified order. Return the first failed check.
4. Evaluate the note checks in their specified order. A failed note check produces a correct verdict with a note.

All three lists use the same `GradingRequirement<TValue>` objects. A test receives the answer and expected value. Returning `true` passes the check, `false` fails it without additional data, and a plain data object fails it with diagnostic information. Tests run only when their stage is reached. A diagnostic explains a comparison failure without influencing the verdict.

For rewriting exercises, pass `original` to `gradeExpression` or `gradeEquation` to prioritize the `originalExpression` or `originalEquation` note when an incorrect answer matches the original after flattening and allowing order changes. Equation comparisons preserve the side assignment. Correct answers retain their verdict and any note. Unchanged incorrect answers skip comparison diagnostics.

For instance, an incorrectly copied sum can produce this field report:

```ts
{ correct: false, note: { code: 'incorrectSumTerm', data: { index: 1 } } }
```

The index is zero-based in the submitted expression. A failed note check gives `correct: true` with the same `note` structure.


## Reusable expression requirements

Import `expressionRequirements` and select the checks relevant to an exercise. The requirements are grouped internally by mathematical subject.

| Group | Requirements |
| --- | --- |
| Form | `isNumeric`, `isInteger`, `isPolynomial`, `isRational`, `isSum`, `isProduct`, `isFraction`, `isFractionLike`, `isPower`, `isRoot`, `isLogarithm`, `noFloats`, `noSums` |
| Fractions | `noFractions`, `noNestedFractions`, `noSumsInNumerators`, `noUnexpandedNumerators`, `simplifiedFractionNumbers`, `simplifiedFractionFactors`, `simplifiedFractions` |
| Powers | `noPowers`, `noNegativeExponents`, `noProductsInPowerBases`, `noPowersInPowerBases`, `noUnexpandedPowerBases`, `noSumsInPowerBases`, `mergedPowers` |
| Simplification | `noUnexpandedBrackets`, `noSumsWithinMinus`, `noSimilarTerms`, `mergedProductNumbers`, `noNumberSimplifications`, `simplifiedExpression` |

`isFraction` checks the top-level fraction representation, while `isFractionLike` also accepts a signed fraction. The simplification requirements use existing CAS checks and simplification rules. The parameterized factories are:

- `noVariable(variable)` and `noVariableInDenominator(variable)` record the offending variable in `data.variable`.
- `changedFrom(original, comparison?)` requires a changed expression. By default it compares structure while allowing order changes.
- `simplifiedWith(options)` checks for further simplification under the specified additional CAS simplification rules.

`noNegativeExponents` records the affected power as a serialized CAS expression in `data.expression`.


## Equation requirements

`equationRequirements` provides the common expression simplification checks for both sides, plus `changedFrom(original, comparison?)` for equation rewriting. The default comparison for this last requirement allows term ordering changes while preserving the original side assignment.

Use `onEquationSide(requirement, side?)` to apply any expression requirement to an equation. Omitting the side applies it to both sides, left first. Reports retain the expression note code and include `data.side` with `left` or `right`, allowing feedback messages to be shared between expression and equation inputs.

```ts
gradeEquation(answer, expected, {
	requirements: [
		equationRequirements.changedFrom(originalEquation),
		onEquationSide(expressionRequirements.isFractionLike, 'left'),
	],
})
```


## Diagnostics

Default expression diagnostics distinguish equivalent representations from non-equivalent answers, identify sign and inverse mistakes, examine expected sums, products and fractions, and diagnose numerical differences where applicable. Sum and product terms are matched one-to-one, including repeated terms. Count notes give `data.actual` and `data.expected`; an incorrect or unsimplified part gives `data.index`.

Equation diagnostics examine the sides, detect prohibited side switches, and reuse expression diagnostics for a side with an identified discrepancy. When the comparison is a CAS equation equality options object, the side diagnosis uses its preprocessing and side comparison settings. Side match notes give the submitted `data.side` and, where applicable, the matched `data.expectedSide` and `data.incorrectSideEquivalent`.

Set `diagnostics: false` to omit the diagnostic code, or supply an ordered list to replace the default diagnostics. For example, `diagnostics: [expressionDiagnostics.equivalence]` reports whether a failed comparison involved an equivalent expression without giving structural hints. The `expressionDiagnostics` and `equationDiagnostics` registries also expose individual form diagnostics for use in such lists.


## Custom requirements and feedback codes

Exercise-specific requirements use the same object format as the standard requirements.

```ts
import type { Expression } from '@step-wise/cas'
import type { GradingRequirement } from '@step-wise/mathematics-grading'

const evenDenominator = {
	code: 'denominatorMustBeEven',
	test: answer => answer.isFraction() && answer.denominator.isInteger() && answer.denominator.toNumber() % 2 === 0,
} satisfies GradingRequirement<Expression>
```

The corresponding component can provide custom feedback for that code. `ExpressionNoteCode` and `EquationNoteCode` describe the standard codes for type-checked feedback lookup maps. The graders also accept custom codes and data in their reports.
