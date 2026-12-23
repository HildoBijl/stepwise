# @step-wise/grading

Grade interpreted values and record verdicts for feedback. This package provides generic grading operations and report types. Use domain-specific graders, such as those in `@step-wise/fundamental-grading`, with these operations.


## Independent fields

Use `gradeFields` in an exercise's `gradeInput` function. Each key picks the submitted and solution values for its grader.

```ts
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'

function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		count: gradeInteger,
		total: (answer, expected) => gradeInteger(answer, expected, { absoluteTolerance: 1 }),
	})
}
```

Each grader returns a `FieldGradeReport`. The optional `note` gives additional information about the verdict. A note contains a `code` and optional serializable `data`. Every configured field is graded, and the overall verdict is true when every report entry passes.

```ts
{
	correct: false,
	report: {
		count: { correct: false, note: { code: 'missingMinusSign' } },
		total: { correct: true },
	},
}
```

The report types, including `GradingReport`, `FieldGradeReport` and `GradingNote`, and `readFieldGradeReport(report, fieldId)` are exported by this package. The grading API can also be used independently of exercises by passing an object with `input` and `solution` to the field graders.


## Unordered fields

Use `gradeUnorderedFields` for answers such as two roots that can be entered in either order.

```ts
gradeInput: data => gradeUnorderedFields(data, ['firstRoot', 'secondRoot'], gradeInteger)
```

The helper finds the maximum number of one-to-one matches. If the expected roots are 2 and 6 and the learner enters 6 and 8, the report marks `firstRoot` correct and `secondRoot` incorrect. Each expected value can be used once. An unmatched field receives an incorrect verdict without a diagnosis tied to an arbitrary expected value.

Use `gradeUnorderedValues(answers, expected, grade)` when the number of submitted fields varies. Pass an object keyed by the submitted field IDs and an array of expected values. The result is correct only when all expected values have been matched and every submitted field is correct. When combining reports, grade the requested answer count as a separate field so missing answers are represented in the report.


## Combining results

Use `combineGrades` to merge results from independent fields and unordered fields. It uses `mergeGradingReports` to reject duplicate keys and derives the overall verdict from the merged entries.
