# @step-wise/form

`@step-wise/form` provides headless form state, field registration, input conversion, validation, and submission for React applications. It manages form behavior without prescribing input components, visual styling, translations, or grading logic.


## Installation

```bash
npm install @step-wise/form react
```

React is a peer dependency. The package currently supports React 19.


## Value lifecycle

Every field distinguishes its temporary editor state from its serializable input value and interpreted domain value.

```text
InputState --normalizeInput--> InputValue --interpretInputValue--> DomainValue
InputState <--hydrateInput---- InputValue
```

- `InputState` contains everything needed by an editor, such as text, cursor position, and selection.
- `InputValue` is the normalized plain-data representation that can be stored or submitted. It may be a primitive, array, or plain object composed recursively from those values.
- `DomainValue` is the value used by application logic, such as a number, expression, or quantity.

Validation is associated with normalized InputValues. Editor-only changes therefore preserve cached validation when normalization produces an equal InputValue.

If a field's hydration rules change, call `store.rehydrateFieldInput(fieldId)` to rebuild its InputState from its current InputValue. To keep the current draft and reapply normalization, use `store.setFieldInputState(fieldId, current => current)`.


## Defining a field

A field definition provides its default InputValue and the conversions between InputState and InputValue. It may customize InputValue equality and DomainValue validation.

```ts
import type { FormFieldDefinition } from '@step-wise/form'

type IntegerInputValue = { type: 'Integer', value: string }
type IntegerInputState = {
	text: string
	cursor: number
}

export const integerFieldDefinition = {
	defaultInputValue: { type: 'Integer', value: '' },
	normalizeInput: state => ({ type: 'Integer', value: state.text }),
	hydrateInput: inputValue => ({ text: inputValue.value, cursor: inputValue.value.length }),
	getInterpretationErrorFeedback: () => 'Enter a valid integer.',
	validateDomainValue: ({ domainValue }) => domainValue >= 0
		? { valid: true }
		: { valid: false, feedback: 'Enter a non-negative integer.' },
} satisfies FormFieldDefinition<IntegerInputState, IntegerInputValue, number>
```

`defaultInputValue` is the field-level fallback. Form-specific `initialInputValues`, such as previously stored answers, override it.


## React usage

`Form` is the recommended entry point. It creates a stable store, provides it to descendants, renders a native form element, prevents navigation on submission, validates the active fields, and invokes `onSubmit` only for valid input.

```tsx
import { Form, useFormField } from '@step-wise/form'

type InputValues = { answer: IntegerInputValue }
type DomainValues = { answer: number }

const interpretInteger = (inputValue: IntegerInputValue) => Number(inputValue.value)

function AnswerField() {
	const field = useFormField('answer', integerFieldDefinition)

	return (
		<>
			<input
				value={field.inputState.text}
				readOnly={field.readOnly}
				onChange={event => field.setInputState(current => ({ ...current, text: event.target.value }))}
				onBlur={() => void field.validate()}
			/>
			{field.validationState.status === 'invalid' && field.validationState.feedback}
		</>
	)
}

export function ExampleForm() {
	return (
		<Form<InputValues, DomainValues>
			initialInputValues={{ answer: { type: 'Integer', value: '2' } }}
			interpretInputValue={interpretInteger}
			onSubmit={submission => console.log(submission)}
		>
			<AnswerField />
			<button type="submit">Submit</button>
		</Form>
	)
}
```

The interpreter receives one `InputValue` and returns its `DomainValue`. Throw an error when the input cannot be interpreted. Include any setting that affects interpretation in the `InputValue`. For example, an expression input can store its angle unit alongside its text. A field's custom equality function must account for those settings so the interpretation cache can detect changes.

Keep the `interpretInputValue` callback stable to avoid clearing validation results on parent renders.

When `initialInputValues` changes after mounting, `initialInputUpdatePolicy` controls how it is applied:

| Policy | Behavior |
| --- | --- |
| `untouched` | Default. Update fields that still equal their previous initial values while preserving user edits. |
| `always` | Replace current field values whenever the supplied initial values change. |
| `never` | Ignore later changes to the supplied initial values. |

Use `FormSection` to assign a section ID to descendant fields so you can validate them together with `store.validateSection(sectionId)`. A field uses the nearest enclosing section ID unless it supplies its own `{ sectionId }` in `useFormField`.

```tsx
import { FormSection } from '@step-wise/form'

<FormSection sectionId="step-1" readOnly>
	<AnswerField />
</FormSection>
```

For a step-by-step form, pass `submissionSections={['step-2']}` to `Form` or call `store.submit({ sectionIds: ['step-2'] })` directly. Only the active fields in those sections are validated and included in the submission. Multiple section IDs may be supplied. The form's section selection can change between submissions. Omit the selection to submit all active fields. When the submitted field set varies, use input and domain value maps that allow those fields to be absent.

Use `store.getSectionFieldIds(sectionId)` to read the currently registered field IDs of a section, for example when determining which inputs to compare with a partial submission.

Native form submission with `submissionSections` uses the Form's validation instead of browser-wide constraint validation.

Set `readOnly` on `Form`, `FormProvider`, `FormSection`, or in the options passed to `useFormField`. The hook returns an effective `readOnly` flag when any enclosing scope or the field enables it. Use this flag to control editor interactions. Store operations remain available for loading saved answers, validating fields, and submitting values.

The same scopes accept `displayOnly`. It also sets the effective `readOnly` flag. Use the field controller's `displayOnly` flag to keep the value out of the tab order while preserving selection and copying where supported.


## Reading live domain values

Use `useFieldDomainValue<number>('answer')` to read one interpreted field or `useFormDomainValues<DomainValues>()` to read all active fields. Both hooks read existing fields through the form provider. The single-field hook returns `undefined` for an absent or uninterpretable field. The form-wide hook returns a partial record that omits such fields.

Use `useFieldInputValue<IntegerInputValue>('answer')` to read a field's normalized InputValue. It returns `undefined` when the field is absent. Both single-field hooks subscribe to that field's InputValue, so editing another field does not trigger a render through those hooks.

These hooks follow normalized InputValues, so cursor and selection changes leave the interpretation intact. They share successful and failed interpretations with validation. A live preview can therefore show an interpreted value before submission even if a domain validator would reject it. Reading a value leaves validation state and feedback alone. Keep `interpretInputValue` synchronous and free of side effects because a preview can call it during render.

Outside React, use `store.getFieldDomainValue(fieldId)` or `store.getFormDomainValues()`. Call `store.invalidateFormValidation()` when validation rules change. This clears validation results and preserves cached interpretations.


## Advanced store usage

Use `createFormStore` and `FormProvider` directly when the store must be owned outside the rendered form, shared with non-React code, or integrated without a native form element.

```tsx
import { useState } from 'react'

import { FormProvider, createFormStore } from '@step-wise/form'

function CustomFormOwner({ children }) {
	const [store] = useState(() => createFormStore<InputValues, DomainValues>({
		interpretInputValue: interpretInteger,
		onSubmit: submission => console.log(submission),
	}))

	return <FormProvider store={store}>{children}</FormProvider>
}
```

Keep a manually created store stable for the lifetime of one form. `Form` already handles this internally.


## Validation

Validation consists of two stages:

1. The store applies `interpretInputValue` to each field's InputValue to obtain DomainValues. Interpretation failures are converted with the field's optional `getInterpretationErrorFeedback`.
2. A successfully interpreted value is passed to the field's optional `validateDomainValue` callback.

Domain validators may be asynchronous. They receive an `AbortSignal` so obsolete work can stop when the InputValue changes or validation is otherwise invalidated. An invalid result can include `details` alongside its feedback message. The Form retains these details with the result so the field can highlight the specific parts that failed validation.

Field validators receive the same form context for manual, live, section, and submit checks. `inputValues` contains the normalized values of active fields, and `domainValues` contains the values that could be interpreted. A successfully interpreted value may still fail its own validator. Both maps are typed as partial because fields may be absent or uninterpretable. A validation result includes only the requested active fields. Fields retained after unmount keep their values for remounting and cannot be validated while inactive. When a remounted field has a new definition with the same default InputValue, its retained value is hydrated using the new definition and cached validation is invalidated. Cached validation otherwise follows the field's own normalized value, so changing another field does not invalidate that result.

Fields validate on explicit requests and submission by default. Set `liveValidation: true` on a field definition to also check after normalized InputValue changes, with a 250 ms debounce. Use `liveValidation: 500` to set the delay in milliseconds, or `liveValidation: 0` to schedule a check without a debounce delay. A field can define `isInputValueEmpty` to skip live checks for empty values, for example `isInputValueEmpty: value => value === ''` for a string InputValue. Explicit validation and submission skip the delay and still check empty fields. Use live validation for checks whose outcome depends on the edited field's value.

Form retains the latest completed result per field and exposes it again when the normalized value matches. During live validation, the `validating` state can include `previousInvalid` for display as stale feedback. A stale result never blocks submission. Returning to an empty value explicitly validated earlier can restore that result too.

```ts
validateDomainValue: async ({ domainValue, signal }) => {
	const response = await fetch(`/api/check/${domainValue}`, { signal })
	return response.ok
		? { valid: true, report: await response.json() }
		: { valid: false, feedback: 'This value is unavailable.' }
}
```

The manager also rejects stale results when a validator does not cooperate with cancellation. Successful validation reports are included in the eventual submission.

Use `validateField`, `validateSection`, or `validateForm` for the desired scope. A submission validates the selected sections, or the complete active form when no selection is provided.


## Input updates and resets

The store supports individual and bulk input updates:

| Method | Behavior |
| --- | --- |
| `setFieldInputState` | Updates editor state and normalizes its InputValue. |
| `setFieldInputValue` | Applies an InputValue and hydrates editor state. |
| `setInputValues` | Replaces the complete supplied InputValue collection. |
| `patchInputValues` | Updates only supplied field IDs. |
| `resetInputValues` | Restores the current initial-value baseline or replaces that baseline first. |
| `updateInitialInputValues` | Updates the baseline using the `untouched`, `always`, or `never` policy. |

Values supplied before their fields register remain pending and are applied when those fields mount.


## Store snapshots

`useFormSnapshot` subscribes through React's `useSyncExternalStore`. A snapshot contains:

- Active field IDs.
- InputStates and InputValues by field ID.
- Validation states by field ID.
- The current submission state.

Snapshots retain their reference until the store emits a change. Use `useFormStore` when an operation is needed without subscribing to snapshots.

Use `store.areInputValuesEqual(fieldId, first, second)` to compare normalized values with the field's equality rule. The store uses deep equality when no custom rule is available.


## Public API

The main high-level exports are:

| Export | Purpose |
| --- | --- |
| `Form` | Creates, provides, validates, and submits a form through a native form element. |
| `createFormStore` | Creates the coordinated headless form store. |
| `FormProvider` | Places a store in React context. |
| `FormSection` | Supplies section membership and read-only state to descendant fields. |
| `useFormStore` | Retrieves the current store without subscribing to its state. |
| `useFormSnapshot` | Subscribes to complete form snapshots. |
| `useFormField` | Registers and controls one typed field. |
| `useFieldInputValue` | Subscribes to one field's normalized input value. |
| `FormFieldDefinition` | Defines field conversion, equality, and validation behavior. |

The field registry, input manager, interpretation manager, validation manager, and submission manager are also exported for advanced composition. Most React applications should use `Form`. Use `createFormStore` for nonstandard integrations that still need the form to coordinate these pieces automatically.

When composing the managers directly, pass an `interpretationManager` created with `createInterpretationManager(registry, interpretInputValue)` to `createValidationManager`. Call the validation manager's `handleInputValueChange(fieldId)` after a normalized value changes. Its `getFieldValidationState(fieldId)` includes queued checks, and the optional `onValidationChange` callback runs when checks start or settle. The Form store calls these automatically and publishes snapshots.


## Package boundary

This package owns:

- Field registration and section membership.
- InputState and InputValue synchronization.
- Interpretation and DomainValue validation.
- Validation caching and asynchronous cancellation.
- Form snapshots, subscriptions, and submission orchestration.

It intentionally does not own visual input components, focus traversal, virtual keyboards, translations, grading feedback, or exercise behavior. Those concerns belong to higher-level input, feedback, and exercise-component packages.


## Related packages

- `@step-wise/input-interpretation` optionally provides Step-Wise's `{ type, value }` InputValue convention and adapter-driven conversion to DomainValues. Its values structurally satisfy this package's plain-data contract.
- `@step-wise/react-utils` provides general-purpose React hooks unrelated to form semantics.
- Domain-specific input packages can build visual field components and keyboards on top of this package.
