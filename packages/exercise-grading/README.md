# @step-wise/exercise-grading

Grade interpreted exercise inputs and record verdicts for feedback. Graders receive domain values. The package does not interpret submissions or render feedback.


## Independent fields

Use `gradeFields` in an exercise's `checkInput` function. Each key picks the submitted and solution values for its grader.

```ts
import { gradeFields, gradeInteger } from '@step-wise/exercise-grading'

function checkInput(data: CallbackData['checkInput']) {
	return gradeFields(data, {
		count: gradeInteger,
		total: (answer, expected) => gradeInteger(answer, expected, { absoluteTolerance: 1 }),
	})
}
```

Each grader returns a `FieldGradeReport`. An incorrect entry can include an `issue`, and a correct one can include an `advisory`. A note contains a `code` and optional serializable `data`. Every configured field is graded, and the overall verdict is true when every report entry passes.

```ts
{
	correct: false,
	report: {
		count: { correct: false, issue: { code: 'missingMinusSign' } },
		total: { correct: true },
	},
}
```

The report types and `readFieldGradeReport(report, fieldId)` are exported by `@step-wise/input-exercises`.


## Unordered fields

Use `gradeUnorderedFields` for answers such as two roots that can be entered in either order.

```ts
checkInput: data => gradeUnorderedFields(data, ['firstRoot', 'secondRoot'], gradeInteger)
```

The helper finds the maximum number of one-to-one matches. If the expected roots are 2 and 6 and the learner enters 6 and 8, the report marks `firstRoot` correct and `secondRoot` incorrect. Each expected value can be used once. An unmatched field receives an incorrect verdict without a diagnosis tied to an arbitrary expected value.


## Combining results

Use `combineGrades` to merge results from independent fields and unordered fields. It uses `mergeInputExerciseReports` from `@step-wise/input-exercises` to reject duplicate keys and derives the overall verdict from the merged entries.
