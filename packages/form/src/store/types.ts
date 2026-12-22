import type { FormFieldDefinition, FormFieldId, FormInputValue, FormSectionId } from '../fields/index.ts'
import type { FormInputStates, FormInputValues, InitialInputUpdatePolicy, InputStateUpdater } from '../input/index.ts'
import type { FormDomainValues, InterpretInputValue } from '../interpretation/index.ts'
import type { FieldValidationState, FormValidationResult } from '../validation/index.ts'
import type { FormSubmissionOptions, FormSubmissionManagerOptions, FormSubmissionResult } from '../submission/index.ts'

/*
 * Form store snapshot type.
 */

export type FormStoreSnapshot = {
	readonly fieldIds: readonly FormFieldId[]
	readonly inputStates: Readonly<FormInputStates>
	readonly inputValues: Readonly<FormInputValues>
	readonly validationStates: Readonly<Record<FormFieldId, FieldValidationState>>
	readonly isSubmitting: boolean
}

/*
 * Form store types.
 */

export type FormStoreOptions<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
	TResult = void,
> = Pick<FormSubmissionManagerOptions<TInputValues, TDomainValues, TResult>, 'onSubmit'> & {
	initialInputValues?: TInputValues
	interpretInputValue: InterpretInputValue<TInputValues[keyof TInputValues], TDomainValues[keyof TDomainValues]>
}

export type FormStore<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
	TResult = void,
> = {
	subscribe: (listener: () => void) => () => void
	registerField: <TInputState, TInputValue extends FormInputValue, TDomainValue = unknown>(
		fieldId: FormFieldId,
		definition: FormFieldDefinition<TInputState, TInputValue, TDomainValue, TInputValues, TDomainValues>,
		sectionId?: FormSectionId,
	) => () => void
	getSnapshot: () => FormStoreSnapshot
	getSectionFieldIds: (sectionId: FormSectionId) => FormFieldId[]
	getFieldDomainValue: <TFieldId extends keyof TDomainValues & FormFieldId>(fieldId: TFieldId, inputValue?: FormInputValue) => TDomainValues[TFieldId] | undefined
	getFormDomainValues: (inputValues?: FormInputValues) => Partial<TDomainValues>
	setFieldInputState: (fieldId: FormFieldId, update: InputStateUpdater) => void
	setFieldInputValue: (fieldId: FormFieldId, inputValue: FormInputValue) => void
	rehydrateFieldInput: (fieldId: FormFieldId) => void
	setInputValues: (inputValues: FormInputValues) => void
	patchInputValues: (inputValues: FormInputValues) => void
	resetInputValues: (inputValues?: FormInputValues) => void
	updateInitialInputValues: (inputValues: FormInputValues, policy?: InitialInputUpdatePolicy) => void
	areInputValuesEqual: (fieldId: FormFieldId, first: FormInputValue, second: FormInputValue) => boolean
	validateField: (fieldId: FormFieldId) => Promise<FieldValidationState>
	validateSection: (sectionId: FormSectionId) => Promise<FormValidationResult>
	validateForm: () => Promise<FormValidationResult<TInputValues, TDomainValues>>
	invalidateFormValidation: () => void
	submit: (options?: FormSubmissionOptions) => Promise<FormSubmissionResult<TInputValues, TDomainValues, TResult>>
}
