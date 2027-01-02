# @step-wise/input-exercise-components

Render input exercises built with `@step-wise/input-exercises` in an `@step-wise/exercise-manager` session. The package uses the shared form and input components and follows the application's Material UI theme and i18n provider.


## Authoring a mono exercise

Pair the existing definition with the problem, worked solution, and optional feedback settings. The factory infers the problem parameters and the solution type from the definition.

```tsx
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { createMonoExerciseComponent } from '@step-wise/input-exercise-components'

import enterInteger from './enterIntegerDefinition.ts'

const component = createMonoExerciseComponent(enterInteger, {
	Problem: ({ parameters: { x } }) => <>
		<p>Enter the number {x}.</p>
		<IntegerInput fieldId="ans" label="Answer" />
	</>,
	Solution: ({ parameters: { x } }) => <p>Type {x} in the field.</p>,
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

The package exports `QuickPracticeIcon` for reuse in exercise-related buttons. It accepts the standard MUI SVG icon presentation props.


## Authoring a step exercise

Use `createStepExerciseComponent` with a step exercise definition, the main problem, and an ordered array of step problems and solutions. Every step requires a `Solution` component. Derive argument types with `StepExerciseComponentData<typeof definition>` just as for mono exercises.

```tsx
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { StepInputArea, Substep, createStepExerciseComponent } from '@step-wise/input-exercise-components'

const component = createStepExerciseComponent(definition, {
	Problem: () => <>
		<p>Calculate the full expression.</p>
		<StepInputArea><IntegerInput fieldId="ans" label="Answer" /></StepInputArea>
	</>,
	steps: [
		{
			Problem: () => <>
				<p>Calculate each product.</p>
				<StepInputArea>
					<Substep substep={1}><IntegerInput fieldId="ab" label="First product" /></Substep>
					<Substep substep={2}><IntegerInput fieldId="cd" label="Second product" /></Substep>
				</StepInputArea>
			</>,
			Solution: ({ solution }) => <p>The products are {String(solution.ab)} and {String(solution.cd)}.</p>,
		},
		// Additional steps ...
	],
})
```

Wrap the fields of each problem in `StepInputArea` so they are only rendered when that part has an active or historical answer. The main answer field can share its ID with a later step because the main input area is removed on splitting. Fields displayed simultaneously must have distinct IDs. A step can specify `carryForward: { newFieldId: earlierFieldId }` to initialize its new editable field using the latest submitted value from an earlier step. Later submissions for the new field take precedence, and the original field retains its own feedback. Substep numbers start at 1 and correspond to the definition's substep metadata. Use the optional `fallback` on `StepInputArea` for alternative problem text when the inputs are hidden. Use `StepHint` to show a hint while the step can be answered.

The exercise maintains a shared form, submits only active sections, and makes previously completed steps and solved substeps display-only. Per-field feedback is reconstructed from the submission and report that graded it. Custom feedback checks receive the step number (0 for the main problem) alongside their usual feedback data. Worked solutions and custom feedback use the cached solution loader, including the dependencies recorded in historical states.

To allow freely selecting a step in local example sessions, pass `allowStateOverrides` to `LocalExerciseSession`. Selecting a step retains the submitted answers and reports through that step, removes later history and reopens the selected step. Completed examples remain editable and can be resubmitted from the reopened state. The form preserves unsubmitted edits in mounted fields when navigating between steps. The refresh button starts a new example.


## Feedback and solutions

The component reads the current participant's latest graded submission and its report from the attempt. Store each field's verdict under `report[fieldId]` to enable automatic field feedback. Fundamental feedback types are included automatically, and an integer report from `gradeInteger` supplies the default sign or direction hint.

Use the optional `feedback` property to configure feedback. The resolver runs `checks` for a field in order, then its type-specific feedback function, then `fallbackChecks`, and finally `getCorrectnessFeedback(correct)`. Each stage supplies feedback only when the earlier stages have supplied no message or presentation. The report always supplies the field verdict, and feedback stays tied to the submitted values.

```tsx
function checkNote({ fieldReport }: Content['feedbackCheck']) {
	if (fieldReport.correct && fieldReport.note?.code === 'alternativeAnswer') return <FeedbackTranslation id="alternativeAnswer">This alternative answer is also accepted.</FeedbackTranslation>
}

const component = createMonoExerciseComponent(enterInteger, {
	Problem,
	Solution,
	feedback: {
		fields: { ans: { fallbackChecks: [checkNote] } },
	},
})
```

An array of checks such as `fields: { ans: [checkNote] }` is shorthand for `fields: { ans: { checks: [checkNote] } }`. Supply `feedback.types` for additional input types. Each type's function receives a `FieldGradeReport` and may return a message, subfield feedback, or `undefined` to continue to the next stage. Feedback types supplied by the exercise override the defaults for those input types.

The shared `FeedbackPresentation` return type is exported by `@step-wise/input-components`.

The host can enable `strictChecks` on `ExerciseOptionsProvider` from `@step-wise/exercise-manager` to report unhandled note codes as errors during development. The option defaults to `false`, allowing general correctness feedback, and checks for missing feedback are deferred while required custom check data is unavailable. For Vite applications, enable it centrally with `strictChecks={import.meta.env.DEV}`.

For multiple choice, the basic feedback types supply messages for selected options and a general message when needed. Customize the wording by original option index, or provide a `defaultMessage` for graded options without a specific message.

```tsx
feedback: {
	fields: {
		ans: {
			0: <FeedbackTranslation id="firstOption">Check the pressure.</FeedbackTranslation>,
			defaultMessage: ({ index, optionCorrect }) => !optionCorrect ? `Check option ${index + 1}.` : undefined,
		},
	},
}
```

An indexed message can also be a function. These functions receive the usual feedback check data, plus the original option `index` and its `optionCorrect` verdict. On completion, the exercise supplies its revealed solution to the shared feedback provider, and multiple-choice fields highlight the remaining correct options.

When the definition supplies `getSolution`, the exercise waits for it to resolve before rendering. All Problem and Solution components receive both `parameters` and `solution`, as do custom feedback checks. The inferred solution type is defined for these callbacks. For a definition without `getSolution`, `solution` is `undefined`, and a worked solution can provide a textual explanation in this case.

Solution resolution is shared within the attempt. It caches the static part separately from the result for the current input dependency. The problem, worked solution, feedback, and solution insertion can use the same result. Synchronous solutions render immediately. Asynchronous solutions use a fading loading indicator, preserving mounted form state while an input dependency changes. Errors are displayed centrally. Descendants that need solution data directly can use `useExerciseSolution()`, which returns the resolved solution or `undefined` for exercises without one.

The worked solution is available in examples, inspection, and finished attempts. The panel opens by default after giving up and in inspection.

To offer **Insert solution**, wrap the rendered exercise or its session in `ExerciseOptionsProvider` with `teacherMode` enabled. The option defaults to `false` and applies to editable solo attempts. Insertion fills the matching fields, including conditional fields revealed by the inserted values, without submitting them.


## Translations

Wrap localized exercises in the application's `TranslationCatalog` and exercise `TranslationGroup`. `MonoExercise` adds the `problem` and `solution` areas. Omit the ID for a single `<Translation>` covering a complete section, or give each independently translated message an ID to group those messages under the section name.

Use `<FeedbackTranslation id="checkSign">Check the sign.</FeedbackTranslation>` for an authored hint. The helper resolves the message under the exercise's `feedback` group, including when a field renders the hint inside the problem. Add `shared` for hints used across exercises in a skill. Shared hints are resolved in a sibling `shared/feedback` group, so an exercise at `practice/enterInteger` uses `practice/shared/feedback`. An optional `group` adds a subgroup to either path.

Package labels use the `packages/inputExerciseComponents` catalog, grouped first by attempt mode (shared, solo or group) and then by exercise type (shared, mono or step). Shared correctness feedback uses the `packages/inputComponents` catalog through `@step-wise/input-components`. Integer hints use the `packages/inputs/fundamental` catalog. These messages and `FeedbackTranslation` render in their source language without an `I18nProvider`. For authored problem and solution messages that also need to work standalone, add `allowMissingProvider` to their `<Translation>` tags.
