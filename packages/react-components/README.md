# @step-wise/react-components

`@step-wise/react-components` provides reusable foundational components for React applications using Material UI. It builds on `@step-wise/react-utils` and contains themed presentation components that are independent of any particular Step-Wise feature or application.


## Installation

```bash
npm install @step-wise/react-components @mui/material @emotion/react @emotion/styled react react-dom
```

React, React DOM, Material UI, and Emotion are peer dependencies. The package currently supports React 19 and Material UI 9.

The package deliberately uses the consuming application's Material UI theme for consistent colors, transitions, dark-mode behavior, and future design-system settings. Applications that do not use Material UI can still reuse the framework-independent `@step-wise/browser-utils` package and the MUI-independent hooks from `@step-wise/react-utils`.


## Usage

Import public components and their types from the package root.

```tsx
import { HorizontalScroller } from '@step-wise/react-components'

export function WideTable() {
	return <HorizontalScroller>
		<table>{/* Wide contents */}</table>
	</HorizontalScroller>
}
```


## HorizontalScroller

`HorizontalScroller` displays contents that may be wider than their container. When overflow is present, it adds a custom horizontal scrollbar and supports touch and pen dragging over the contents. The scrollbar is keyboard-accessible through the arrow, Page Up, Page Down, Home, and End keys.

| Prop | Behavior |
| --- | --- |
| `children` | Contents placed inside the horizontally movable area. |
| `edgePadding` | Empty space in pixels retained at either horizontal edge while scrolling. Defaults to `0`. |
| `scrollbarOverlay` | Places the scrollbar over the contents instead of reserving external space. Defaults to `false`. |

The component observes both its container and contents, so the scrollbar automatically appears, disappears, and resizes when their dimensions change.


## FeedbackIcon

`FeedbackIcon` renders a filled Material UI icon for the `success`, `error`, `warning`, or `info` tone. Use `sx` to set the color, size, and spacing for the surrounding component. Pass `titleAccess` when the icon conveys information that a screen reader should announce.


## InputFrame

`InputFrame` gives native and custom editors the same themed border, padding, and focus styles. The editing area has a shared minimum height of `2.8rem` (about 45 px at the default root font size) and grows with its contents, so single-line inputs and taller expression editors can use the same frame. A composite editor can place several controls inside one frame.

```tsx
import { InputFrame } from '@step-wise/react-components'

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

The label sits inside an empty, unfocused field and floats into the outline when focus enters the editing area or `filled` is true. The notch opens alongside the label, with a narrow gradient between the surrounding background and the field surface. The editor supplies `filled` based on its own value. While the field is empty, its native placeholder fades in and out alongside the moving label. Entering text hides the placeholder immediately. Labels that wrap are placed above the editor, and the transitions respect the user's reduced-motion preference. Set `--InputFrame-surround` via `sx` if the frame sits on a surface other than the theme's default background.

Pass a `prefix` such as `x =` to display content before the outlined editor. The prefix aligns with the editor, and any feedback stays below the editor. Use the label or the editor's accessible name to identify the field.

The frame width includes the prefix and its gap. It defaults to 300 px from the theme's `sm` breakpoint up and fills the available width below it. Pass `fullWidth` to fill the available width at every breakpoint.

Set `feedbackStale` when the feedback refers to a previous value. By default, `staleFeedback="keep"` keeps the icon and message visible but faded. The border, glow, icon, and message use the neutral color while the feedback is stale. Pass `staleFeedback="hide"` to hide the icon and message until fresh feedback arrives.

Use `htmlFor` to associate the label with a native control. For a custom control or group, pass `labelId` and reference it with `aria-labelledby` on the editor. Use `feedback` for a message below the field and link it to the control via `feedbackId` and `aria-describedby`. The outline is neutral by default and gains a glow on focus. `feedbackTone` adds a trailing status icon and colors the outline, glow, floated label, and feedback together. The label keeps its neutral color while inside the field. Use `warning` for invalid input, `error` for incorrect answers, and `success` for correct answers. The editor applies disabled behavior and accessibility attributes. Use `sx` to customize the outer layout, for example to set the width.


## Related packages

- `@step-wise/browser-utils` contains framework-independent browser and DOM primitives.
- `@step-wise/react-utils` contains the hooks used to observe dimensions and browser events.
- `@step-wise/math-display` builds on this package to display scrollable block mathematics.
