import type { FieldValidationState, FormDomainValues, FormFieldController, FormFieldDefinition, FormFieldId, FormInputValue, FormInputValues, FormSectionId } from '@step-wise/form'

import type { FieldFeedback } from '../feedback/index.ts'

export type InputFieldFeedbackOptions = {
	readonly feedbackDependencies?: readonly FormFieldId[]
}

// The options that can be provided to an input field upon creation.
export type InputFieldOptions<
	TInputState,
	TInputValue extends FormInputValue,
	TDomainValue = unknown,
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
> = InputFieldFeedbackOptions & {
	fieldId: FormFieldId
	definition: FormFieldDefinition<TInputState, TInputValue, TDomainValue, TInputValues, TDomainValues>
	sectionId?: FormSectionId
	readOnly?: boolean
	displayOnly?: boolean
	disabled?: boolean
}

// The presentation state of an input field, which is provided to the field's children via context.
export type InputFieldPresentation<TInputValue extends FormInputValue = FormInputValue> = {
	fieldId: FormFieldId
	readOnly: boolean
	displayOnly: boolean
	disabled: boolean
	validationState: FieldValidationState<TInputValue>
	feedback: FieldFeedback | undefined
}

// The useInputField hook returns an InputFieldController, which combines the FormFieldController with the InputFieldPresentation.
export type InputFieldController<TInputState, TInputValue extends FormInputValue> = FormFieldController<TInputState, TInputValue> & InputFieldPresentation<TInputValue>
