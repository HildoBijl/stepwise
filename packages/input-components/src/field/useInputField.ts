import { type FormDomainValues, type FormInputValue, type FormInputValues, useFormField } from '@step-wise/form'

import { useFieldFeedback } from '../feedback/useFieldFeedback.ts'

import type { InputFieldController, InputFieldOptions } from './types.ts'

// Register a field with the form, with given readOnly/disabled settings.
export function useInputField<
	TInputState,
	TInputValue extends FormInputValue,
	TDomainValue = unknown,
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
>({ fieldId, definition, sectionId, readOnly = false, displayOnly = false, disabled = false, feedbackDependencies }: InputFieldOptions<TInputState, TInputValue, TDomainValue, TInputValues, TDomainValues>): InputFieldController<TInputState, TInputValue> {
	const field = useFormField(fieldId, definition, { sectionId, readOnly, displayOnly })
	const feedback = useFieldFeedback(fieldId, field.validationState, feedbackDependencies)
	return { ...field, fieldId, disabled, feedback }
}
