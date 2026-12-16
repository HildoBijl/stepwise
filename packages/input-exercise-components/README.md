# @step-wise/input-exercise-components

Render input exercises built with `@step-wise/input-exercises` in an `@step-wise/exercise-manager` session. The package uses the shared form and input components and follows the application's Material UI theme and i18n provider.


## Authoring a mono exercise

Pair the existing definition with the problem, optional worked solution, and optional feedback callback. The factory infers the problem parameters and the solution type from the definition.

```tsx
import { IntegerInput } from '@step-wise/basic-inputs'
import { createMonoExerciseComponent, getIntegerFeedback } from '@step-wise/input-exercise-components'

import enterInteger from './enterIntegerDefinition.ts'

const component = createMonoExerciseComponent(enterInteger, {
	Problem: ({ parameters: { x } }) => <>
		<p>Enter the number {x}.</p>
		<IntegerInput fieldId="ans" label="Answer" />
	</>,
	Solution: ({ parameters: { x } }) => <p>Type {x} in the field.</p>,
	getFeedback: ({ input, solution, report, correct }) => {
		if (!correct && input.ans === -solution.ans)
			return { ans: { message: 'Check the sign.' } }
		return { ans: getIntegerFeedback(input.ans, report?.ans) }
	},
})

const exercises = [{ exerciseId: 'enterInteger', definition: enterInteger, component }]
```

For functions declared outside the factory call, import `MonoExerciseComponentData` and derive their argument types from the definition.

```tsx
type Content = MonoExerciseComponentData<typeof enterInteger>

function Problem({ parameters: { x } }: Content['Problem']) {
	return <p>Enter the number {x}.</p>
}
```

Pass the collection to a local, connected, or inspection session. Supply the virtual keyboard provider at the page level when using fields that register a keyboard. For group attempts, pass `participantId` to the connected session or inspection to select whose answer and feedback are displayed. The connected session supplies the available group controls.

Solo practice checks answers immediately. Group practice sends individual actions and shows the pending submissions and give-up votes. Supply the connected session's `group` prop with the roster and resolution readiness to display who's missing and when the round can be checked.

Problem fields inherit display-only mode during inspection and after completion. They remain read-only editors while grading is pending. The form validates the input before sending it to the session. Inspection restores the selected historical input. The original submit controls are available again after a failed connected submission.


## Feedback and solutions

The component reads the current participant's latest graded submission and its report from the attempt. A field report of the form `{ correct: boolean }` supplies default feedback beneath the field. `getCorrectnessFeedback(correct)` picks a translated phrase for that result.

Use the exercise's `getFeedback` callback for type-specific feedback and hints. For an integer field, `getIntegerFeedback(answer, report)` can use a field report with `correct: false` and a `compare` value of `-1` or `1` to provide a directional hint. When the callback leaves a field's message unspecified, the field uses the general phrase. Feedback stays tied to the submitted values.

When the definition supplies `getSolution`, the exercise calls `getFeedback` after the solution resolves and passes the resolved value. If loading fails, feedback can still come from the grading report. For a definition without `getSolution`, the callback receives `solution: undefined`.

Solution resolution is shared within the attempt. It caches the static part separately from the result for the current input dependency. The worked solution, feedback, and solution insertion can use the same result. A problem can render while that data is loading. Descendants that need solution data directly can use `useExerciseSolution()`.

The worked solution is available in examples, inspection, and finished attempts. The panel opens by default after giving up and in inspection.

To offer **Insert solution**, pass `allowInsertSolution` to the rendered component from the application’s registration wrapper, for example `component: props => <Exercise {...props} allowInsertSolution />`. The option defaults to `false` and applies to editable solo attempts. Insertion fills the matching fields without submitting them.


## Translations

Wrap localized exercises in the application's `TranslationCatalog` and exercise `TranslationGroup`. `MonoExercise` adds the `problem` and `solution` areas. Omit the ID for a single `<Translation>` covering a complete section, or give each independently translated message an ID to group those messages under the section name.

Use `<FeedbackTranslation id="checkSign">Check the sign.</FeedbackTranslation>` for an authored hint. The helper resolves the message under the exercise's `feedback` group, including when a field renders the hint inside the problem. Add `shared` for hints used across exercises in a skill. The host can pass `sharedFeedbackGroup` as an absolute group path within the current catalog. Shared hints default to the catalog's top-level `feedback` group. An optional `group` adds a subgroup to either path.

Package labels and reusable feedback use the `packages/inputExerciseComponents` catalog. They and `FeedbackTranslation` render in their source language without an `I18nProvider`. For authored problem and solution messages that also need to work standalone, add `allowMissingProvider` to their `<Translation>` tags.
