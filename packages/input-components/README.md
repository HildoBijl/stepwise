# @step-wise/input-components

`@step-wise/input-components` provides React primitives for building form inputs. It connects editors to `@step-wise/form` and provides local focus handling for custom controls. The application supplies the markup, styling, labels, and input behavior.


## Installation

```bash
npm install @step-wise/input-components @step-wise/form react react-dom
```

The package supports React 19.


## Fields

Call `useInputField({ fieldId, definition, sectionId, readOnly, disabled })` inside a `Form` or `FormProvider` when the editor owns its rendering. The hook returns the Form field controller with its typed InputState, normalized InputValue, setters, validation state, and `validate`, plus field identity and presentation flags. Keep the field definition stable across renders.

Use `InputField` to make presentation data available to nested components. Its render function receives the typed controller. Descendants can call `useInputFieldContext()` to access the field ID, flags, and validation state.

```tsx
import type { FormFieldDefinition } from '@step-wise/form'
import { InputField } from '@step-wise/input-components'

const definition: FormFieldDefinition<string, string> = {
	defaultInputValue: '',
	normalizeInput: text => text.trim(),
	hydrateInput: value => value,
}

export function AnswerField({ readOnly = false }: { readOnly?: boolean }) {
	return <InputField fieldId="answer" definition={definition} readOnly={readOnly}>
		{field => <>
			<label>
				Answer
				<input
					value={field.inputState}
					readOnly={field.readOnly}
					disabled={field.disabled}
					aria-invalid={field.validationState.status === 'invalid'}
					onChange={event => field.setInputState(event.target.value)}
				/>
			</label>
			{field.validationState.status === 'invalid' && field.validationState.feedback}
		</>}
	</InputField>
}
```

Apply `readOnly` and `disabled` to the editor's interaction handlers or DOM properties. Both are presentation flags. The field stays registered with Form and can still be updated programmatically, validated, and submitted.


## Focus

Use native focus behavior for controls such as `input` and `button`. For a custom focus target, spread `focusProps` from `useFocusableInput<HTMLDivElement>()` onto the target. Provide the control's role, accessible name, and editing handlers according to its behavior.

The hook provides `isFocused`, which includes focus on descendants, and imperative `focus()` and `blur()`. Its default tab stop follows DOM order. `tabbable: false` allows imperative focus outside the tab order. `disabled: true` removes the root tab stop and disables the hook's `focus()` call. Apply disabled semantics to interactive descendants and guard custom interactions separately.


## Related packages

- [`@step-wise/form`](../form/README.md) owns field registration, input values, validation, and submission.
