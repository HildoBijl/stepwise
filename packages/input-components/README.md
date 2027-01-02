# @step-wise/input-components

`@step-wise/input-components` provides React components and hooks for building form inputs. It connects editors to `@step-wise/form` and provides the themed input frame, feedback, local focus handling, and a shared virtual keyboard. The application supplies the editor and its input behavior.


## Workspace usage

Run `npm ci` from the repository root to install the workspace. This package is workspace-private while it depends on the private `@step-wise/i18n` package.

The package supports React 19 and Material UI 9. The frame, feedback icons, and keyboard dock use the application's Material UI theme.


## Fields

Use `InputGroup` to stack multiple input fields vertically with consistent spacing. Individual input fields can be rendered directly.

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

Apply the controller's `readOnly` and `disabled` flags to the editor's interaction handlers or DOM properties. `readOnly` combines the field option with the settings inherited from `Form` and `FormSection`. The field stays registered with Form and can still be updated programmatically, validated, and submitted.

`displayOnly` inherits from the same scopes and implies `readOnly`. Keep the displayed value selectable and out of the tab order. `InputDisplay` works for plain text. Structured editors can retain their markup and call `useDisplayOnlyCopy` to format clipboard text when the browser selection is wholly inside the field. Set `showFocus={false}` on `InputFrame` to suppress its focus styling when focus only serves selection.


## Input history

Call `useInputHistory({ restore, areSnapshotsEqual })` once per editor to add undo and redo. The editor defines its immutable snapshots and restores them through its usual state setters. A snapshot can include the draft and the caret or selection. Restoring a snapshot should bypass edit recording.

- Call `recordEdit({ before, after, kind })` when an edit changes the draft. Consecutive edits of the same kind (`typing` or `deleting`) group when their snapshots line up. Backspace and forward Delete both use `deleting`. Compare the selection as well as the draft in `areSnapshotsEqual`.
- Use `atomic` for paste, cut, edits that consume a selection, and structural changes such as creating a fraction bar. A drawing editor can record one `atomic` edit for an entire completed drag.
- Call `breakGroup()` after user-driven selection changes or when leaving the editor. Call `reset()` when an external action replaces the draft.
- Use `undo()` and `redo()` to restore a checkpoint. Both return whether they restored one. `canUndo` and `canRedo` let an editor display button availability. Recording a new edit clears redo.

At the start of an editable field's key handler, pass the event to `handleKeyDown`. It handles Ctrl+Z or Cmd+Z for undo and Ctrl+Shift+Z, Cmd+Shift+Z, or Ctrl+Y for redo. Pass native `beforeinput` events to `handleBeforeInput` to support browser-issued undo and redo. Both handlers prevent the default action and return `true` for a handled command, even when the corresponding stack is empty. Stop processing the event when they return `true`.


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

The submit handler or exercise integration generates the feedback and publishes the snapshot when grading finishes. `useInputField` returns the current `feedback`, and descendants of `InputField` can read it from `useInputFieldContext`. Validation feedback takes precedence and is available without a provider. Feedback includes the input value it was based on, so fields with indexed highlights can resolve them even when the editor displays an equivalent value in a different order.

An input can declare `feedbackDependencies` with the IDs of other fields its grading uses. The feedback appears while its own input and all dependencies match the submitted values, using Form's equality rules. For dependencies that are currently unmounted, an integration can supply their current values through `dependencyInputValues`. A mounted field's value takes precedence over a supplied value.

A provider can also supply `revealedSolution`, a map of domain values for fields whose answers may be revealed. Input components can read a field's value through `useRevealedSolution(fieldId)`. This works independently of whether a submission has been graded or still matches the current input.

Use `getFeedbackPresentation(field.feedback)` to read the message, tone, invalid and stale flags, and grading subfields when rendering feedback.

Feedback functions can use `FeedbackPresentation` to return a message and optional subfield feedback. `FeedbackMessage` describes either a React message or a function that receives the data associated with a grading code. Use `resolveFeedbackMessage(messages, code, data)` to look up the message, receiving `undefined` if the code is unknown.

Use `getCorrectnessFeedback(correct)` to select a translated standard correct or incorrect message when no more specific hint is available. The phrases are shared by exercise feedback and multiple-choice option feedback.


## FeedbackIcon

`FeedbackIcon` renders a filled Material UI icon for the `success`, `error`, `warning`, or `info` tone. Use `sx` to set the color, size, and spacing for the surrounding component. Pass `titleAccess` when the icon conveys information that a screen reader should announce.


## InputFrame

`InputFrame` gives native and custom editors the same themed border, padding, and focus styles. The editing area has a shared minimum height of `2.8rem` (about 45 px at the default root font size) and grows with its contents, so single-line inputs and taller expression editors can use the same frame. A composite editor can place several controls inside one frame.

```tsx
import { InputFrame } from '@step-wise/input-components'

<InputFrame
	label="Answer"
	htmlFor="answer"
	filled={value !== ''}
	feedbackTone={invalid ? 'warning' : undefined}
	disabled={disabled}
	feedback={feedback}
	feedbackId="answer-feedback"
>
	<input
		id="answer"
		value={value}
		onChange={onChange}
		aria-invalid={invalid}
		aria-describedby={feedback ? 'answer-feedback' : undefined}
		disabled={disabled}
		style={{ border: 0, background: 'transparent', color: 'inherit' }}
	/>
</InputFrame>
```

The label sits inside an empty, unfocused field and floats into the outline when focus enters the editing area or `filled` is true. The notch opens alongside the label, with a narrow gradient between the surrounding background and the field surface. The editor supplies `filled` based on its own value. While the field is empty, its native placeholder fades in and out alongside the moving label. Entering text hides the placeholder immediately. Long labels stay on a single line and are truncated with an ellipsis. Floating labels have more room for text at their reduced size, and a tooltip shows the full text if the floating label is still truncated. The transitions respect the user's reduced-motion preference. Set `--InputFrame-surround` via `sx` if the frame sits on a surface other than the theme's default background.

Pass a `prefix` such as `x =` to display content before the outlined editor. The prefix aligns with the editor, and any feedback stays below the editor. Use the label or the editor's accessible name to identify the field.

The frame width includes the prefix and its gap. It defaults to 300 px from the theme's `sm` breakpoint up and fills the available width below it. Pass `fullWidth` to fill the available width at every breakpoint.

Set `feedbackStale` when the feedback refers to a previous value. By default, `staleFeedback="keep"` keeps the icon and message visible but faded. The border, glow, icon, and message use the neutral color while the feedback is stale. Pass `staleFeedback="hide"` to hide the icon and message until fresh feedback arrives.

To signal a rejected edit, leave `warningFlashKey` unset initially and increment it on each rejection. The frame briefly tints the background and flashes the outline and floating label together while preserving the current feedback.

Use `htmlFor` to associate the label with a native control. For a custom control or group, pass `labelId` and reference it with `aria-labelledby` on the editor. Use `feedback` for a message below the field and link it to the control via `feedbackId` and `aria-describedby`. The outline is neutral by default and gains a glow on focus. `feedbackTone` adds a trailing status icon and colors the outline, glow, floated label, and feedback together. The label keeps its neutral color while inside the field. Use `warning` for invalid input, `error` for incorrect answers, and `success` for correct answers. The editor applies disabled behavior and accessibility attributes. Use `sx` to customize the outer layout, for example to set the width.


## Focus

Use native focus behavior for controls such as `input` and `button`. For a custom focus target, spread `focusProps` from `useFocusableInput<HTMLDivElement>()` onto the target. Provide the control's role, accessible name, and editing handlers according to its behavior.

The hook provides `isFocused`, which includes focus on descendants, and imperative `focus()` and `blur()`. Its default tab stop follows DOM order. `tabbable: false` allows imperative focus outside the tab order. `disabled: true` removes the root tab stop and disables the hook's `focus()` call. Apply disabled semantics to interactive descendants and guard custom interactions separately.


## Virtual keyboard

Place a `VirtualKeyboardProvider` around editors that use the keyboard, including their read-only and display-only modes. Both `useVirtualKeyboard` and `useVirtualKeyboardTarget` require this provider. Use `VirtualKeyboardDock` for a themed panel fixed to the bottom of the viewport. Place it after the page content in the scroll container so its in-flow spacer leaves room to scroll past the open keyboard. Each editor calls `useVirtualKeyboardTarget` with its layout and a callback that interprets key strings. Spread the returned handlers onto the editor's focus target. Pass `disabled: true` to keep that target inactive. When combining this hook with `useFocusableInput`, call both hooks' focus and blur handlers on the same element.

The dock centers the keypad and scales it uniformly when it exceeds the available width or half the visible viewport height, including the tabs and bottom safe area. Keys, gaps, and icons scale together. When the dock opens, the active editor or layout changes, or the viewport resizes, the dock scrolls a covered editor into view.

```tsx
import { useState } from 'react'

import { VirtualKeyboardDock, VirtualKeyboardKey, VirtualKeyboardProvider, useVirtualKeyboardTarget } from '@step-wise/input-components'

function DigitEditor() {
	const [value, setValue] = useState('')
	const targetProps = useVirtualKeyboardTarget<HTMLInputElement>({
		layout: <VirtualKeyboardKey keyValue="1">1</VirtualKeyboardKey>,
		onKeyPress: key => setValue(current => current + key),
	})
	return <input {...targetProps} aria-label="Digits" inputMode="none" value={value} onChange={event => setValue(event.target.value)} />
}

export function Example() {
	return <VirtualKeyboardProvider defaultOpen>
		<DigitEditor />
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>
}
```

The provider remembers the open preference as focus moves between editors. The panel and its toggle share a focus region, so keyboard users can tab to the keys. Pointer presses on `VirtualKeyboardKey` retain editor focus, and the button can also be activated through native keyboard interaction. Pass `disabled` on individual keys as needed.

Pass `onFocusLeave` to the target hook to run cleanup when focus leaves both the editor and the panel.

Use `NumericKeyboardKeyIcon` inside a key to render a digit, decimal separator, minus sign, power-of-ten symbol, left or right arrow, or backspace. The icon is decorative. The surrounding button provides the accessible name.

Wrap multiple keys in `VirtualKeyboardGrid` and pass the number of `columns` for the layout. It uses 44 px square keys and 8 px gaps at full size. Use CSS grid placement for keys that span columns. With `halfKeyColumns`, a standard key spans two tracks, which lets rows start halfway between adjacent key positions and lets wider keys span three tracks.

Pass `tone="secondary"` to `VirtualKeyboardKey` for a key that uses the theme's secondary colors. `TextKeyboard` provides a compact `abc` layout. Use `layout="withOperators"` for a separate row of math operators. The `decimal` prop sets the decimal key's displayed symbol in that layout. Pass the editor's `isKeyDisabled` callback and optional `keyLabels` overrides.

`VirtualKeyboardProvider` loads shared accessible key names from the `packages/inputs/keyboard` catalog. The dock's toggle label uses the same catalog. Both fall back to English without an `I18nProvider`. Pass a `keyLabels` map to the provider to override shared names, keyed by `keyValue`. An individual key can supply `aria-label` or `aria-labelledby` to override the shared name.

Pass `defaultOpen` to set the initial preference, or pass `open` and `onOpenChange` to control it from the application. For example, the application can restore a saved preference and fall back to the viewport width. The panel opens only while an editor is active.

For an editor with several keyboards, pass `tabs` to `useVirtualKeyboardTarget`. Each tab supplies an `id`, accessible `label`, `icon`, and `layout`. The panel can render those icons as buttons and call `selectTab(id)` to open the selected layout. Use `activeTabId` to style the selected tab.

For a custom panel, call `useVirtualKeyboard` and spread `panelProps` onto its root. Use `anchor` to position an editor-relative panel. The panel can be rendered in a portal within the same document. The application decides when to suppress the system keyboard using `inputMode`, which layouts and layout tabs to offer, and how to handle editing actions such as inserting text, moving the caret, or deleting. For a component that is both a target and a consumer of `useVirtualKeyboard`, memoize its layout or tabs so publishing the configuration does not trigger another update. The target hook keeps the registered key callback stable and calls the latest handler.


## Related packages

- [`@step-wise/form`](../form/README.md) owns field registration, input values, validation, and submission.
