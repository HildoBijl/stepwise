# @step-wise/fundamental-inputs

`@step-wise/fundamental-inputs` provides fundamental React inputs that register with `@step-wise/form` and use the shared Step-Wise input components.


## Workspace usage

This workspace package depends on the private `@step-wise/i18n` package. Run the repository's npm install from the workspace root and import from `@step-wise/fundamental-inputs` in consumers that declare it as a dependency.


## IntegerInput

`IntegerInput` renders a native text editor inside `InputFrame`. It stores the existing `IntegerInputValue` format, such as `{ type: 'Integer', value: '-42' }`. Use the integer adapter in the Form interpreter to produce a JavaScript safe integer.

The entered number uses `KaTeX_Main` when the application loads the KaTeX stylesheet, with a serif fallback. The placeholder uses the theme's regular font. The editor displays a mathematical minus sign and stores it as an ASCII hyphen.

`fundamentalFeedbackTypes` is exported from `@step-wise/fundamental-inputs` and translates integer and multiple-choice note codes produced by `@step-wise/fundamental-grading`. Input exercise components use these feedback types by default.

```tsx
import { Form } from '@step-wise/form'
import { VirtualKeyboardProvider, useVirtualKeyboard } from '@step-wise/input-components'
import { type IntegerInputValue, integerInputValueAdapter } from '@step-wise/value-types'
import { IntegerInput } from '@step-wise/fundamental-inputs'

type InputValues = { answer: IntegerInputValue }
type DomainValues = { answer: number }

export function Example() {
	return <VirtualKeyboardProvider>
		<Form<InputValues, DomainValues> interpretInputValue={integerInputValueAdapter.interpret} onSubmit={({ domainValues }) => console.log(domainValues.answer)}>
			<IntegerInput fieldId="answer" label="Answer" />
			<button type="submit">Submit</button>
		</Form>
		<KeyboardPanel />
	</VirtualKeyboardProvider>
}

function KeyboardPanel() {
	const { anchor, isOpen, layout, panelProps, setOpen } = useVirtualKeyboard()
	if (!anchor) return null
	return <div {...panelProps}>
		<button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>Keyboard</button>
		{isOpen && layout}
	</div>
}
```

Use `positive` to allow only non-negative integers, including zero. Place `IntegerInput` under a `VirtualKeyboardProvider` with an application-rendered panel. Editable fields activate the integer keypad on focus and use `inputMode="none"` to request suppression of the system keyboard. Physical keyboard input still works. Read-only and disabled fields leave the keypad inactive. The keypad uses one row from the Material UI theme's `sm` breakpoint and two rows on narrower screens.

Provide a plain-text `placeholder` to override the default, and a `label` or `aria-label` to name the editor. The default placeholder and validation messages use the `integer` group of the `packages/inputs/fundamental` catalog. The icon-only keys take their accessible names from the shared `packages/inputs/keyboard` catalog. All of these strings fall back to English without an `I18nProvider`.

The keypad disables keys when they cannot change the text or selection. For example, at the start of the input, Backspace stays disabled until the caret moves right or text is selected.

`IntegerInput` and `MultipleChoiceInput` accept `displayOnly` directly or inherit it from their form or section. Display-only fields show the saved answer and feedback outside the tab order.

Use Ctrl+Z or Cmd+Z to undo, and Ctrl+Shift+Z, Cmd+Shift+Z, or Ctrl+Y to redo. Physical and virtual typing share one history, and undo restores the selection. Replacing the value from the form clears the field's history.

Use `prefix` for content outside the border, such as `x =`. Inside a surrounding `Translation`, `label` and `prefix` are translatable slots. To translate a custom placeholder, supply a string from `useTextTranslation`.

The field is 300 px wide by default, including its prefix, and fills the available width below the theme's `sm` breakpoint. Use `fullWidth` to fill the available width on larger screens too.

To show grading feedback, supply an entry for the field ID in the enclosing `FeedbackProvider`. Integer entries use a `correct` flag and an optional `message`. Set `feedbackDependencies` on the input if its grading depends on other fields. Form validation feedback takes precedence.

Set `liveValidation` to check edits with the default 250 ms debounce, or pass a delay in milliseconds such as `liveValidation={500}`. Use `liveValidation={0}` to schedule checks without a debounce delay. Empty edits are skipped during live validation and checked on submit. `IntegerInput` forwards the `InputFrame` option `staleFeedback`. The default `"keep"` fades the previous warning while a check is pending, and `"hide"` clears the message and icon immediately. Both options still validate the current value on submit. Supply a stable `validateDomainValue` callback for additional checks, such as a prime-number requirement. When `positive` is set, the non-negative check runs first.


## MultipleChoiceInput

Use `MultipleChoiceInput` inside `Form` for a group of radio buttons. Pass `multiple` to use checkboxes. `choices` accepts React content. The group has the translated accessible name “Answer choices” by default. Pass `aria-label` to give it a more specific name. `readOnly` preserves the selection for inspection, while `disabled` gives the controls their disabled appearance. Neither mode accepts edits.

The field fills the available width by default. Use `sx` to override its width.

Activate a selected radio option again to clear the answer. A required field then shows its validation message on submission.

```tsx
<MultipleChoiceInput fieldId="answer" choices={['First', 'Second', 'Third']} mapping={[2, 0]} />
```

`mapping` gives the original choice indices to display, in order. In this example the first displayed option submits `2`. Use `generateMultipleChoiceMapping` from `@step-wise/value-types` when generating exercise parameters to make a random subset or order reproducible. The form interpreter can use `multipleChoiceInputValueAdapter.interpret` for the `MultipleChoice` envelope. Its value is an index for a radio selection, an array of indices for checkboxes, or `[]` when unanswered. Use `required={false}` to allow an empty submission.

In `FeedbackProvider`, a multiple-choice entry can carry a group `message` and `subfields` keyed by original option index. Group messages appear in an alert beneath the choices. Each option message appears in smaller text under its own card. Feedback follows the graded selection and any `feedbackDependencies`. Form validation takes precedence and uses a warning alert. The default validation and grading messages use the `multipleChoice` group of the `packages/inputs/fundamental` catalog. The basic feedback types translate the per-option verdicts from `gradeMultipleChoice` and show a missing-choice message when at least one correct option was selected and other required options are missing.

When the provider supplies a `revealedSolution` containing the correct selection, `MultipleChoiceInput` also highlights the correct options that had no grading feedback, without adding option messages.


## Related packages

- [`@step-wise/form`](../form/README.md) owns registration and validation.
- [`@step-wise/input-components`](../input-components/README.md) provides the themed input frame, feedback, and virtual keyboard.
