# @step-wise/physics-inputs

Physics input fields for `@step-wise/form`. The package uses the shared input frame, feedback, and virtual keyboard. Its default messages use the `packages/inputs/physics` catalog with English fallbacks.


## PrecisionNumberInput

`PrecisionNumberInput` edits a decimal number and an optional power of ten. It stores the existing `PrecisionNumberInputValue` format, for example `{ type: 'PrecisionNumber', value: { number: '2.0', power: '3' } }`. Use `precisionNumberInputValueAdapter.interpret` from `@step-wise/physics-value-types` in the Form interpreter.

Place the field under a `VirtualKeyboardProvider` with an application-rendered panel. Type `e`, `^`, or `*`, or press the power-of-ten key to enter the exponent. An empty exponent is visible while the selection touches it. Pass `allowPower={false}` to disable exponent entry. Pass `positive` to allow non-negative numbers and keep signed exponents.

The browser highlights selections within and across both parts. If a selection spans the separator, replacement starts in the number and keeps any unselected exponent suffix. Both decimal dots and commas are accepted. Supply `validateDomainValue` for additional submit-time checks.


## UnitInput

`UnitInput` edits a product of unit factors and an optional denominator. It uses the existing `UnitInputValue` format. For example, `kg * m / s^2` stores `{ type: 'Unit', value: { numerator: [{ text: 'kg' }, { text: 'm' }], denominator: [{ text: 's', power: '2' }] } }`. Use `unitInputValueAdapter.interpret` from `@step-wise/physics-value-types` as the form interpreter.

Type `*` or Space to add a factor, `/` to enter the denominator, and `^` or a digit after a symbol to enter its exponent. A minus sign in an exponent moves the factor to the other side of the fraction. The virtual keyboard offers unit and letter tabs.

Copy a whole unit as plain text and paste it into an empty field or over a whole-field selection. To edit part of a single factor, paste symbols or digits into its corresponding part. A rejected paste flashes the frame. Unknown symbols and invalid exponents are marked as you type. Submit-time validation displays a message. Pass `required={false}` to accept an empty, dimensionless unit, or `validateDomainValue` to add a domain check.


## Related packages

- [`@step-wise/physics-value-types`](../physics-value-types/README.md) provides the input-value adapter.
- [`@step-wise/input-components`](../input-components/README.md) provides the themed input frame, feedback, and virtual keyboard.
