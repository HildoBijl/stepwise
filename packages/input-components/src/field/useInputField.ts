import { type FormDomainValues, type FormInputValue, type FormInputValues, useFormField } from '@step-wise/form'

import type { InputFieldController, InputFieldOptions } from './types.ts'

// Register a field with the form, with given readOnly/disabled settings.
export function useInputField<
	TInputState,
	TInputValue extends FormInputValue,
	TDomainValue = unknown,
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
>({ fieldId, definition, sectionId, readOnly = false, disabled = false }: InputFieldOptions<TInputState, TInputValue, TDomainValue, TInputValues, TDomainValues>): InputFieldController<TInputState, TInputValue> {
	const field = useFormField(fieldId, definition, { sectionId })
	return { ...field, fieldId, readOnly, disabled }
}
