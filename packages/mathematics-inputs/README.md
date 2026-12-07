# @step-wise/mathematics-inputs

Structured React expression editing for `@step-wise/form`. The field uses the shared input frame, feedback, and virtual keyboard. Import the stylesheet matching the installed version of KaTeX once in the application.

```tsx
import { Form } from '@step-wise/form'
import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'
import { ExpressionInput, interpretExpressionInputValue } from '@step-wise/mathematics-inputs'
import type { ExpressionInputValue } from '@step-wise/math-input-value'
import 'katex/dist/katex.min.css'

function Example() {
	return <VirtualKeyboardProvider>
		<Form<{ answer: ExpressionInputValue }>
			interpretInputValue={interpretExpressionInputValue}
			onSubmit={({ inputValues }) => console.log(inputValues.answer)}>
			<ExpressionInput fieldId="answer" label="Expression" />
			<button type="submit">Submit</button>
		</Form>
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>
}
```

ExpressionInput accepts `features` to enable or disable groups of keys, and separate `interpretationSettings` and `expressionSettings` for the stored value. Validation runs on submit by default. Supply `liveValidation` or `validateDomainValue` for additional checks.


## Editing

The editor uses the existing structured expression format. It supports fractions, square and indexed roots, logarithm bases, scripts and accents. Move with the arrow keys, extend a selection with Shift, or drag to select. Shift+Left and Shift+Right cross a whole construct in one step when the selection starts outside it. A selection that starts inside a construct returns through the original slot when you reverse direction. Undo and redo retain the selection and group typing into steps.

The math keypad uses the `2 + 3` tab. The `abc` keypad includes a number row and a row of math operators. Set `features={{ decimal: true }}` to allow decimal entry. Both keypads and the expression display use the locale's decimal separator. The stored value and copied text use a period. Set `features={{ eMath: true }}` to enable the dedicated Euler key. The regular `e` remains available when letter input is enabled. Type `dot(` or `hat(` to insert an accent.

Copy and cut write canonical plain-text math. Paste uses the shared `math-input-value` parser and recognizes canonical construct names. Localized construct shortcuts are available while typing. The field's feature settings also apply to pasted input. A space separates a fraction from a neighboring factor, as in `x 2/3` or `2/3 x`. Spaces immediately around the slash are ignored. Parentheses group compound operands, as in `(x+1)/3`. Clipboard text can use `□` for an empty slot when needed.


## Localized notation

Wrap the fields in `MathNotationProvider` to supply the active locale and a typed `MathNotation` configuration. Canonical names always work. A text function can have several input aliases and an optional preferred display spelling. A construct can have several input aliases. Form stores canonical text functions, and structured nodes retain their typed command for Backspace. On a locale change, edited drafts are re-normalized and untouched drafts are rehydrated.
