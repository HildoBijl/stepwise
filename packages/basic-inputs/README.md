# @step-wise/basic-inputs

`@step-wise/basic-inputs` provides basic React inputs that register with `@step-wise/form` and use the shared Step-Wise input components.


## Workspace usage

This workspace package depends on the private `@step-wise/i18n` package. Run the repository's npm install from the workspace root and import from `@step-wise/basic-inputs` in consumers that declare it as a dependency.


## IntegerInput

`IntegerInput` renders a native text editor inside `InputFrame`. It stores the existing `IntegerInputValue` format, such as `{ type: 'Integer', value: '-42' }`. Use the integer adapter in the Form interpreter to produce a JavaScript safe integer.

The entered number uses `KaTeX_Main` when the application loads the KaTeX stylesheet, with a serif fallback. The placeholder uses the theme's regular font. The editor displays a mathematical minus sign and stores it as an ASCII hyphen.

```tsx
import { Form } from '@step-wise/form'
import { type IntegerInputValue, integerInputValueAdapter } from '@step-wise/value-types'
import { IntegerInput } from '@step-wise/basic-inputs'

type InputValues = { answer: IntegerInputValue }
const interpretInput = ({ answer }: InputValues) => ({ answer: integerInputValueAdapter.interpret(answer) })

export function Example() {
	return <Form interpretInput={interpretInput} onSubmit={({ domainValues }) => console.log(domainValues.answer)}>
		<IntegerInput fieldId="answer" label="Answer" />
		<button type="submit">Submit</button>
	</Form>
}
```

Use `positive` to allow only non-negative integers, including zero. `readOnly` and `disabled` control interaction. To opt in to the on-screen integer keypad, pass `virtualKeyboard` and place the field under a `VirtualKeyboardProvider` with an application-rendered keyboard panel. The native keyboard is requested by default. In virtual keyboard mode, the field uses `inputMode="none"` to request suppression of the system keyboard.

Provide a plain-text `placeholder` to override the default, and a `label` or `aria-label` to name the editor. The default placeholder, validation messages, and keypad accessibility labels render in English without an `I18nProvider`. With a provider, applications can translate them in their `inputs/basic` catalog under the `integer` group.

Use `prefix` for content outside the border, such as `x =`. Inside a surrounding `Translation`, `label` and `prefix` are translatable slots. To translate a custom placeholder, supply a string from `useTextTranslation`.

The field is 300 px wide by default, including its prefix, and fills the available width below the theme's `sm` breakpoint. Use `fullWidth` to fill the available width on larger screens too.

After grading, pass `gradingFeedback` with the submitted `inputValue`, a `correct` flag, and an optional message. The field shows the grading feedback when its current normalized value matches that submission. Form validation feedback takes precedence.

Set `liveValidation` to check edits as they happen, or pass `liveValidation={{ debounceMs: 250 }}` to tune the delay. Empty edits are skipped during live validation and checked on submit. `IntegerInput` forwards the `InputFrame` option `staleFeedback`. The default `"keep"` fades the previous warning while a check is pending, and `"hide"` clears the message and icon immediately. Both options still validate the current value on submit. Supply a stable `validateDomainValue` callback for additional checks, such as a prime-number requirement. When `positive` is set, the non-negative check runs first.


## Related packages

- [`@step-wise/form`](../form/README.md) owns registration and validation.
- [`@step-wise/input-components`](../input-components/README.md) provides the optional virtual keyboard.
- [`@step-wise/react-components`](../react-components/README.md) provides the themed input frame.
