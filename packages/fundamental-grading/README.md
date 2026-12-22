# @step-wise/fundamental-grading

Grade the fundamental Integer and MultipleChoice value types defined by `@step-wise/value-types`. Use these graders with the report types and field grading functions from `@step-wise/grading`.


## Integer grading

`gradeInteger` checks numeric equality using the comparison options from `@step-wise/js-utils`. It reports a note for sign or direction errors when applicable.

```ts
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'

const result = gradeFields(data, {
	count: gradeInteger,
	total: (answer, expected) => gradeInteger(answer, expected, { absoluteTolerance: 1 }),
})
```


## Multiple choice

Use `gradeMultipleChoice` with `gradeFields` for either a single option or an unordered array of selected options. The grader records the verdict for each selected option in `subfields`, keyed by its original index. A `missingOptions` note records when a multiple or empty selection omits required options. Unselected options have no subfield verdict.

```ts
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'

gradeInput: data => gradeFields(data, { answer: gradeMultipleChoice })
```

The React feedback messages for these note codes are supplied by `fundamentalFeedbackTypes` from `@step-wise/fundamental-inputs` and are included automatically by input exercise components.

The shared `FieldGradeReport` and `GradingNote` types are also exported by this package.
