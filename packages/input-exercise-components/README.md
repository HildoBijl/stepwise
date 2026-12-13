# @step-wise/input-exercise-components

Render input exercises built with `@step-wise/input-exercises` in an `@step-wise/exercise-manager` session. The package uses the shared form and input components and follows the application's Material UI theme and i18n provider.


## Authoring a mono exercise

Pair the existing definition with the problem, optional worked solution, and optional feedback callback. The factory infers the problem parameters and the solution type from the definition.

```tsx
import { IntegerInput } from '@step-wise/basic-inputs'
import { createMonoExerciseComponent } from '@step-wise/input-exercise-components'

import enterInteger from './enterIntegerDefinition.ts'

const component = createMonoExerciseComponent(enterInteger, {
	Problem: ({ parameters: { x }, readOnly }) => <>
		<p>Enter the number {x}.</p>
		<IntegerInput fieldId="ans" label="Answer" readOnly={readOnly} />
	</>,
	Solution: ({ parameters: { x } }) => <p>Type {x} in the field.</p>,
	getFeedback: ({ input, solution, correct }) => {
		if (!correct && typeof solution?.ans === 'number' && input.ans === -solution.ans)
			return { ans: { message: 'Check the sign.' } }
		return {}
	},
})

const exercises = [{ exerciseId: 'enterInteger', definition: enterInteger, component }]
```

Pass the collection to a local, connected, or inspection session. Supply the virtual keyboard provider at the page level when using fields that register a keyboard. For group attempts, pass `participantId` to the connected session or inspection to select whose answer and feedback are displayed. The connected session supplies the available group controls.

The `Problem` component forwards `readOnly` to its fields. This applies during inspection, after completion, and while grading is pending. The form validates the input before sending it to the session. Inspection restores the selected historical input. The original submit controls are available again after a failed connected submission.


## Feedback and solutions

The component reads the current participant's latest graded submission and its report from the attempt. A field report of the form `{ correct: boolean }` supplies the default field feedback. `getFeedback` can add a message or override the field presentation based on the submitted input, interpreted values, solution, and report. The shared feedback provider shows grading feedback while the relevant input values match that submission.

Solution resolution is shared within the attempt. It caches the static part separately from the result for the current input dependency. The worked solution, feedback, and solution insertion can use the same result. A problem can render while that data is loading. Descendants that need solution data directly can use `useExerciseSolution()`.

The worked solution is available in examples, inspection, and finished attempts. Set `allowInsertSolution` only when the exercise should offer the answer in an editable form, such as a demo or authoring tool. Insertion fills the matching fields without submitting them.

The package's shared labels use the `packages/inputExerciseComponents` catalog. The authored problem, explanation, and hints can use the surrounding application's translation scope.
