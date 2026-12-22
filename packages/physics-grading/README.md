# @step-wise/physics-grading

Grade interpreted physics values and produce field reports for use with `@step-wise/exercise-grading`. The graders use the existing comparison options from `@step-wise/physics-core`.


## Grading fields

```ts
import { gradeFields } from '@step-wise/exercise-grading'
import { gradePrecisionNumber, gradeUnit, gradeQuantity } from '@step-wise/physics-grading'

const grading = gradeFields(data, {
	value: (answer, expected) => gradePrecisionNumber(answer, expected, { significantDigitTolerance: 0 }),
	unit: gradeUnit,
	quantity: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
})
```

Each grader reports the verdict and, where applicable, a `note` with an issue or advisory code. Precision number grading prioritizes numerical discrepancies, significant digits and exponent requirements. Quantity grading diagnoses unit problems first, then numerical problems after unit conversions. The numerical margin advisories use one third of the configured tolerance for correct but marginal answers, respecting the precision number's minimum absolute tolerance. Near misses are diagnosed using three times the effective numerical tolerance, independently of significant digit and exponent requirements.

For a unit that must match its original representation and order, use `{ target: 'unchanged', combine: false, sort: false }`. By default, unit grading accepts equivalent units of the same size, while quantity grading allows equivalent units of different sizes when the converted numerical values match.

Use `gradeQuantity(answer, expected, { requireStandardUnits: true })` when an exercise explicitly asks for standard units. This prerequisite checks the original unit and its prefixes before the normal quantity comparison.

The React feedback messages for these codes are available through `physicsFeedbackTypes` in `@step-wise/physics-inputs`.

Import `FieldGradeReport` and `GradingNote` from this package to type consumers of the grading results. These are the shared report types defined by `@step-wise/input-exercises`.
