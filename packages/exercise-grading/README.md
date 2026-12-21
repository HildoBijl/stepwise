# @step-wise/exercise-grading

Grade interpreted exercise inputs and record verdicts for feedback. Graders receive domain values. The package does not interpret submissions or render feedback.


## Independent fields

Use `gradeFields` in an exercise's `gradeInput` function. Each key picks the submitted and solution values for its grader.

```ts
import { gradeFields, gradeInteger } from '@step-wise/exercise-grading'

function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		count: gradeInteger,
		total: (answer, expected) => gradeInteger(answer, expected, { absoluteTolerance: 1 }),
	})
}
```

Each grader returns a `FieldGradeReport`. The optional `note` describes an issue for an incorrect entry or an advisory for a correct one. A note contains a `code` and optional serializable `data`. Every configured field is graded, and the overall verdict is true when every report entry passes.

```ts
{
	correct: false,
	report: {
		count: { correct: false, note: { code: 'missingMinusSign' } },
		total: { correct: true },
	},
}
```

The report types and `readFieldGradeReport(report, fieldId)` are exported by `@step-wise/input-exercises`. `FieldGradeReport` and `GradingNote` are also available from this package for consumers of the grading API.


## Unordered fields

Use `gradeUnorderedFields` for answers such as two roots that can be entered in either order.

```ts
gradeInput: data => gradeUnorderedFields(data, ['firstRoot', 'secondRoot'], gradeInteger)
```

The helper finds the maximum number of one-to-one matches. If the expected roots are 2 and 6 and the learner enters 6 and 8, the report marks `firstRoot` correct and `secondRoot` incorrect. Each expected value can be used once. An unmatched field receives an incorrect verdict without a diagnosis tied to an arbitrary expected value.


## Multiple choice

Use `gradeMultipleChoice` with `gradeFields` for either a single option or an unordered array of selected options. The grader records the verdict for each selected option in `subfields`, keyed by its original index. A `missingOptions` issue records when a multiple or empty selection omits required options. Unselected options have no subfield verdict.

```ts
gradeInput: data => gradeFields(data, { answer: gradeMultipleChoice })
```


## Combining results

Use `combineGrades` to merge results from independent fields and unordered fields. It uses `mergeInputExerciseReports` from `@step-wise/input-exercises` to reject duplicate keys and derives the overall verdict from the merged entries.
