# @step-wise/physics-inputs

Physics input fields for `@step-wise/form`. The package uses the shared input frame, feedback, and virtual keyboard.


## PrecisionNumberInput

`PrecisionNumberInput` edits a decimal number and an optional power of ten. It stores the existing `PrecisionNumberInputValue` format, for example `{ type: 'PrecisionNumber', value: { number: '2.0', power: '3' } }`. Use `precisionNumberInputValueAdapter.interpret` from `@step-wise/physics-value-types` in the Form interpreter.

Place the field under a `VirtualKeyboardProvider` with an application-rendered panel. Type `e`, `^`, or `*`, or press the power-of-ten key to enter the exponent. An empty exponent is visible while the selection touches it. Pass `allowPower={false}` to disable exponent entry. Pass `positive` to allow non-negative numbers and keep signed exponents.

The browser highlights selections within and across both parts. If a selection spans the separator, replacement starts in the number and keeps any unselected exponent suffix. Both decimal dots and commas are accepted. Supply `validateDomainValue` for additional submit-time checks.


## Related packages

- [`@step-wise/physics-value-types`](../physics-value-types/README.md) provides the input-value adapter.
- [`@step-wise/input-components`](../input-components/README.md) provides the themed input frame, feedback, and virtual keyboard.
