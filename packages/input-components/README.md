# @step-wise/input-components

`@step-wise/input-components` provides React primitives for building form inputs. It connects editors to `@step-wise/form` and provides local focus handling and a shared virtual keyboard. The application supplies the markup, styling, labels, and input behavior.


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


## Feedback

Place an optional `FeedbackProvider` inside the form around its inputs. Pass a `snapshot` containing the latest grading feedback and the submitted, normalized values it was based on.

```tsx
<FeedbackProvider snapshot={{
	inputValues: { answer: '42' },
	feedback: { answer: { correct: true, message: 'Correct answer.' } },
}}>
	<AnswerField />
</FeedbackProvider>
```

The submit handler or exercise integration generates the feedback and publishes the snapshot when grading finishes. `useInputField` returns the current `feedback`, and descendants of `InputField` can read it from `useInputFieldContext`. Validation feedback takes precedence and is available without a provider.

An input can declare `feedbackDependencies` with the IDs of other fields its grading uses. The feedback appears while its own input and all dependencies match the submitted values, using Form's equality rules. For dependencies that are currently unmounted, an integration can supply their current values through `dependencyInputValues`. A mounted field's value takes precedence over a supplied value.


## Focus

Use native focus behavior for controls such as `input` and `button`. For a custom focus target, spread `focusProps` from `useFocusableInput<HTMLDivElement>()` onto the target. Provide the control's role, accessible name, and editing handlers according to its behavior.

The hook provides `isFocused`, which includes focus on descendants, and imperative `focus()` and `blur()`. Its default tab stop follows DOM order. `tabbable: false` allows imperative focus outside the tab order. `disabled: true` removes the root tab stop and disables the hook's `focus()` call. Apply disabled semantics to interactive descendants and guard custom interactions separately.


## Virtual keyboard

Place a `VirtualKeyboardProvider` around the editors and one keyboard panel. Each eligible editor calls `useVirtualKeyboardTarget` with its layout and a callback that interprets key strings. Spread the returned handlers onto the editor's focus target. Pass `disabled: true` to opt out for a disabled or read-only editor. When combining this hook with `useFocusableInput`, call both hooks' focus and blur handlers on the same element.

```tsx
import { useState } from 'react'

import { VirtualKeyboardKey, VirtualKeyboardProvider, useVirtualKeyboard, useVirtualKeyboardTarget } from '@step-wise/input-components'

function DigitEditor() {
	const [value, setValue] = useState('')
	const targetProps = useVirtualKeyboardTarget<HTMLInputElement>({
		layout: <VirtualKeyboardKey keyValue="1">1</VirtualKeyboardKey>,
		onKeyPress: key => setValue(current => current + key),
	})
	return <input {...targetProps} aria-label="Digits" inputMode="none" value={value} onChange={event => setValue(event.target.value)} />
}

function KeyboardPanel() {
	const { anchor, isOpen, layout, panelProps, setOpen } = useVirtualKeyboard()
	return <div {...panelProps} hidden={!anchor}>
		<button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>Keyboard</button>
		{isOpen && layout}
	</div>
}

export function Example() {
	return <VirtualKeyboardProvider defaultOpen>
		<DigitEditor />
		<KeyboardPanel />
	</VirtualKeyboardProvider>
}
```

The provider remembers the open preference as focus moves between editors. The panel and its toggle share a focus region, so keyboard users can tab to the keys. Pointer presses on `VirtualKeyboardKey` retain editor focus, and the button can also be activated through native keyboard interaction. Pass `disabled` on individual keys as needed.

Pass `defaultOpen` to set the initial preference, or pass `open` and `onOpenChange` to control it from the application. For example, the application can restore a saved preference and fall back to the viewport width. The panel opens only while an editor is active.

For an editor with several keyboards, pass `tabs` to `useVirtualKeyboardTarget`. Each tab supplies an `id`, accessible `label`, `icon`, and `layout`. The panel can render those icons as buttons and call `selectTab(id)` to open the selected layout. Use `activeTabId` to style the selected tab.

Use `anchor` for an editor-relative panel or style the panel as a bottom-docked keyboard. The panel can be rendered in a portal within the same document. The application decides when to suppress the system keyboard using `inputMode`, which layouts and layout tabs to offer, and how to handle editing actions such as inserting text, moving the caret, or deleting. For a component that is both a target and a consumer of `useVirtualKeyboard`, stabilize its layout and key callback with `useMemo` and `useCallback` so publishing the target configuration does not trigger another update.


## Related packages

- [`@step-wise/form`](../form/README.md) owns field registration, input values, validation, and submission.
