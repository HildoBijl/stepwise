# @step-wise/basic-inputs

`@step-wise/basic-inputs` provides basic React inputs that register with `@step-wise/form` and use the shared Step-Wise input components.


## Workspace usage

This workspace package depends on the private `@step-wise/i18n` package. Run the repository's npm install from the workspace root and import from `@step-wise/basic-inputs` in consumers that declare it as a dependency.


## IntegerInput

`IntegerInput` renders a native text editor inside `InputFrame`. It stores the existing `IntegerInputValue` format, such as `{ type: 'Integer', value: '-42' }`. Use the integer adapter in the Form interpreter to produce a JavaScript safe integer.

The entered number uses `KaTeX_Main` when the application loads the KaTeX stylesheet, with a serif fallback. The placeholder uses the theme's regular font. The editor displays a mathematical minus sign and stores it as an ASCII hyphen.

```tsx
import { Form } from '@step-wise/form'
import { VirtualKeyboardProvider, useVirtualKeyboard } from '@step-wise/input-components'
import { type IntegerInputValue, integerInputValueAdapter } from '@step-wise/value-types'
import { IntegerInput } from '@step-wise/basic-inputs'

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

Provide a plain-text `placeholder` to override the default, and a `label` or `aria-label` to name the editor. The default placeholder and validation messages use the `integer` group of the `inputs/basic` catalog. The icon-only keys take their accessible names from the shared `inputs/keyboard` catalog. All of these strings fall back to English without an `I18nProvider`.

The keypad disables keys when they cannot change the text or selection. For example, at the start of the input, Backspace stays disabled until the caret moves right or text is selected.

Use `prefix` for content outside the border, such as `x =`. Inside a surrounding `Translation`, `label` and `prefix` are translatable slots. To translate a custom placeholder, supply a string from `useTextTranslation`.

The field is 300 px wide by default, including its prefix, and fills the available width below the theme's `sm` breakpoint. Use `fullWidth` to fill the available width on larger screens too.

After grading, pass `gradingFeedback` with the submitted `inputValue`, a `correct` flag, and an optional message. The field shows the grading feedback when its current normalized value matches that submission. Form validation feedback takes precedence.

Set `liveValidation` to check edits as they happen, or pass `liveValidation={{ debounceMs: 250 }}` to tune the delay. Empty edits are skipped during live validation and checked on submit. `IntegerInput` forwards the `InputFrame` option `staleFeedback`. The default `"keep"` fades the previous warning while a check is pending, and `"hide"` clears the message and icon immediately. Both options still validate the current value on submit. Supply a stable `validateDomainValue` callback for additional checks, such as a prime-number requirement. When `positive` is set, the non-negative check runs first.


## Related packages

- [`@step-wise/form`](../form/README.md) owns registration and validation.
- [`@step-wise/input-components`](../input-components/README.md) provides the optional virtual keyboard.
- [`@step-wise/react-components`](../react-components/README.md) provides the themed input frame.
