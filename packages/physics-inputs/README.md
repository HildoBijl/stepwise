# @step-wise/physics-inputs

Physics input fields for `@step-wise/form`. The package uses the shared input frame, feedback, and virtual keyboard. Its default messages use the `packages/inputs/physics` catalog with English fallbacks.

`physicsFeedbackTypes` translates grading issue and advisory codes produced by `@step-wise/physics-grading`. Pass it to the input exercise component's `feedback.types` option to use the standard messages for precision numbers, units and quantities.

All fields accept `displayOnly` and inherit it from their form or section. Display-only fields stay outside the tab order but accept pointer focus for selection and copying. Focus in this mode shows no caret, frame glow, or virtual keyboard. Copy uses the same clipboard format as in the editable field.

All three fields validate on submit by default. Pass `liveValidation` to validate nonempty edits with the default 250 ms debounce, or pass a delay in milliseconds such as `liveValidation={500}`. Use `liveValidation={0}` to schedule a check without a debounce delay. Live validation runs the same built-in checks and custom `validateDomainValue` callback as submit validation. The default `staleFeedback="keep"` fades the previous warning while a new check is pending. Use `staleFeedback="hide"` to hide it instead.

All three fields support undo with Ctrl+Z or Cmd+Z and redo with Ctrl+Shift+Z, Cmd+Shift+Z, or Ctrl+Y. Physical and virtual keys share the field's history. Consecutive typing or deletion can form one undo step. Paste, cut, selection replacements, and structural changes such as inserting a fraction bar each get their own step.


## PrecisionNumberInput

`PrecisionNumberInput` edits a decimal number and an optional power of ten. It stores the existing `PrecisionNumberInputValue` format, for example `{ type: 'PrecisionNumber', value: { number: '2.0', power: '3' } }`. Use `precisionNumberInputValueAdapter.interpret` from `@step-wise/physics-value-types` in the Form interpreter.

Place the field under a `VirtualKeyboardProvider` with an application-rendered panel. Type `e`, `^`, or `*`, or press the power-of-ten key to create an exponent at the caret or jump to the end of the existing exponent. Creating the exponent moves the text to the right of the caret into it, dropping any decimal separator. An empty exponent is visible while the selection touches it. Pass `allowPower={false}` to disable exponent entry. Pass `positive` to allow non-negative numbers and keep signed exponents.

An empty exponent closes when focus leaves both the editor and the virtual keyboard.

The power-of-ten separator counts as one character when selecting and copies as `* 10^`. Removing it with Backspace, Delete, or Cut joins the remaining digits into the number. Pasting scientific notation without an existing separator splits the number at the insertion, moving the suffix to the exponent. Scientific notation copies as plain text like `2.0 * 10^3`. Both decimal dots and commas are accepted. Supply `validateDomainValue` for additional checks.


## UnitInput

`UnitInput` edits a product of unit factors and an optional denominator. It uses the existing `UnitInputValue` format. For example, `kg * m / s^2` stores `{ type: 'Unit', value: { numerator: [{ text: 'kg' }, { text: 'm' }], denominator: [{ text: 's', power: '2' }] } }`. Use `unitInputValueAdapter.interpret` from `@step-wise/physics-value-types` as the form interpreter.

The field's `InputState` is an editable string such as `kg*m/s^2`. A `validateDomainValue` callback can read that string from `inputState` or the normalized factors from `inputValue.value`.

Type `*` or Space to add a factor, `/` to enter the denominator, and `^` or a digit after a symbol to enter its exponent. Inserting multiplication or division inside an exponent moves the digits after the caret into the new factor's exponent. Empty slots created by multiplication or division must be filled or removed before submitting. A minus sign in an exponent moves the factor to the other side of the fraction. The virtual keyboard offers unit and letter tabs.

An empty denominator is removed when the caret or selection moves out of it, or when focus leaves both the editor and the virtual keyboard.

The Units keyboard puts the digits above its unit keys on narrow screens and moves them into a numpad beside the unit keys from the theme's `sm` breakpoint up.

Typing or pasting an alias from `@step-wise/physics-core` replaces it with its unit or prefix symbol. Aliases such as `mu`, `Ohm`, and `degC` accept any capitalization. Unit and prefix symbols are case-sensitive.

To enter a power before filling in a unit symbol, press `^` to move to the exponent first. Starting a power inside a unit symbol splits the symbol into two factors. For example, typing `2` between `kg` and `m` creates `kg^2 * m`. Typing a letter after an exponent digit starts a new factor and moves any remaining exponent digits to it.

Backspace, Delete, and Cut use the same rules to remove unit text and separators. The editor joins surviving symbols or exponent digits when they fit into one factor, including for an unknown unit symbol. Validation handles unknown symbols. A multiplication sign remains where the two parts need separate factors. Typing over a selection replaces it only if the key works at the resulting caret.

Copy and paste unit text, products, and fractions. Pasting at the caret preserves the surrounding unit text and places the caret after the insertion. In an exponent, leading digits extend it and a following symbol starts another factor. A fraction cannot be pasted into the denominator or add a second fraction bar. A rejected paste flashes the frame.

Incomplete drafts such as `m * ^2` can also round-trip through the clipboard. A faded square marks each empty unit slot. When the caret is in the slot, the square hides and the caret sits in the middle of the reserved space. Unknown symbols and invalid exponents are marked as you type. Submit-time validation displays a message. Pass `required={false}` to accept an empty, dimensionless unit, or `validateDomainValue` to add a domain check.


## QuantityInput

`QuantityInput` edits a precision number and a unit in one field. Set the form interpreter to `quantityInputValueAdapter.interpret` from `@step-wise/physics-value-types`. The field uses the existing `QuantityInputValue` format and interprets to a `Quantity` from `@step-wise/physics-core`.

Place the field under a `VirtualKeyboardProvider`. Type a space after the number to move to the unit, or use the number, unit, and letter tabs. You can select, copy, and cut across the number, exponent, and unit. A combined paste such as `3 * 10^45 m` goes to both editing regions in a single edit.

The field requires a unit by default. Use `requireUnit={false}` to allow dimensionless quantities, `positive` to require a non-negative number, or `allowPower={false}` to disable scientific notation. Use `validateDomainValue` to add domain checks.

Validation shows one message at a time. If both parts fail interpretation, it shows the number error first. QuantityInput reuses the number and unit feedback from the standalone fields.

In a `validateDomainValue` callback, `inputState.value` holds the editable number and power strings, and `inputState.unit` holds the unit draft string.


## Related packages

- [`@step-wise/physics-value-types`](../physics-value-types/README.md) provides the input-value adapter.
- [`@step-wise/input-components`](../input-components/README.md) provides the themed input frame, feedback, and virtual keyboard.
