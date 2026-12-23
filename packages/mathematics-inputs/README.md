# @step-wise/mathematics-inputs

Structured React expression and equation editing for `@step-wise/form`. Both fields use the shared input frame, feedback, and virtual keyboard. Import the stylesheet matching the installed version of KaTeX once in the application.

`mathematicsFeedbackTypes` translates the grading notes from `@step-wise/mathematics-grading`. Pass it to an input exercise component's `feedback.types` option for standard expression and equation feedback. Equation feedback reuses expression messages and identifies the affected side when the report provides one. The graders' `diagnostics` option controls the structural hints, and exercise-specific feedback checks can override the standard messages.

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

Both fields accept separate `interpretationSettings` and `expressionSettings` for the stored value. Validation runs on submit by default. Supply `liveValidation` or `validateDomainValue` for additional checks.

Use `retainOnUnmount` for conditional fields whose value should be restored when they become visible again. An unmounted field does not participate in validation or submission.

Use `validateDomainValue={validateWithVariables(expression.collectVariables())}` on either field to allow only the given variables, including their subscripts and accents.

Set `displayOnly` on either field or its enclosing form or section to keep the formatted mathematics outside the tab order. The value stays selectable, and copying a selection within the field writes canonical plain-text math.


## EquationInput

Use `EquationInput` in a form that interprets `EquationInputValue` with `interpretEquationInputValue`. A form with both kinds of fields can dispatch to the appropriate interpreter using the value's `type`. A valid equation is delivered as a CAS `Equation`.

The field is full-width and centers the equation while it fits. Longer equations scroll horizontally. The equals key is enabled in every preset. Validation requires one outermost equals sign and a complete expression on each side. An equals sign in a subscript is treated as part of the variable's name. Nested equals signs elsewhere are reported as validation errors.


## Presets and features

| Preset | Enabled features |
| --- | --- |
| `basic` | Addition and subtraction |
| `arithmetic` | Basic plus multiplication, division, and grouping brackets |
| `algebra` | Arithmetic plus the `abc` tab, powers, and roots |
| `numeric` | Arithmetic plus powers, roots, trigonometry, logarithms, π, and Euler's number |
| `full` (default) | Numeric plus the `abc` tab and subscripts |

Use `features` to override individual settings. For example, `preset="numeric" features={{ decimal: true, trigonometry: false }}` enables decimal entry and disables trigonometry. Every preset starts with `decimal`, `plusMinus`, and `greek` off. Enabling `greek` adds the Greek tab and enables Greek shortcuts, including `pi`. Enabling just `pi` adds the π key and the `pi` shortcut. Set `plusMinus: true` to enable the ± key and the `pm` shortcut.

The `algebra` option controls the `abc` tab. Latin letters remain available on a physical keyboard, including in the numeric preset, so users can type commands like `sqrt(`. Use domain validation if an answer must evaluate to a number. The `brackets` option controls grouping brackets. Enabled functions can still insert their argument parentheses.

The `logarithms` option enables the base-10 and editable-base keys, as well as typing `ln(`.


## Editing

The editor uses the existing structured expression format. It supports fractions, square and indexed roots, logarithm bases, scripts and accents. Move with the arrow keys, extend a selection with Shift, or drag to select. Shift+Left and Shift+Right cross a whole construct in one step when the selection starts outside it. A selection that starts inside a construct returns through the original slot when you reverse direction. Undo and redo retain the selection and group typing into steps.

The math keypad uses the `2 + 3` tab. The `abc` keypad includes a number row and a row of math operators. Both keypads and the expression display use the locale's decimal separator. The stored value and copied text use a period. The `euler` setting controls the dedicated Euler key. The regular `e` behaves like other Latin letters. When accents are enabled, type `dot(` or `hat(` to insert one.

Copy and cut write canonical plain-text math. Paste uses the shared `math-input-value` parser and recognizes canonical construct names. Localized construct shortcuts are available while typing. The field's feature settings also apply to pasted input. A space separates a fraction from a neighboring factor, as in `x 2/3` or `2/3 x`. Spaces immediately around the slash are ignored. Parentheses group compound operands, as in `(x+1)/3`. Clipboard text can use `□` for an empty slot when needed.


## Localized notation

Wrap the fields in `MathNotationProvider` to supply the active locale and a typed `MathNotation` configuration. Canonical names always work. A text function can have several input aliases and an optional preferred display spelling. A construct can have several input aliases. Form stores canonical text functions, and structured nodes retain their typed command for Backspace. On a locale change, edited drafts are re-normalized and untouched drafts are rehydrated.


## Source layout

`ExpressionInput/` and `EquationInput/` contain the public components and their tests. Both use `field/` for form integration and validation feedback, `editor/` for rendering and interaction, and `settings/` for presets and localized notation.

Subfolder indexes define the imports available to other folders in the package. The root index explicitly selects the package's public exports.
