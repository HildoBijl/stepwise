import type { ReactNode } from 'react'

import type { FormFieldId, FormSectionId, FormInputValue, FormFieldRegistry } from '../fields/index.ts'
import type { FormInputManager, FormInputValues } from '../input/index.ts'

/*
 * Fundamental validation types.
 */

export type FormDomainValues = Record<FormFieldId, unknown>

export type InterpretInput<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
> = (inputValues: TInputValues) => TDomainValues

/*
 * Field validation state types.
 */

export type InvalidFieldValidationState<TInputValue extends FormInputValue = FormInputValue> =
	{ status: 'invalid', inputValue: TInputValue, feedback?: ReactNode }

export type CompletedFieldValidationState<TInputValue extends FormInputValue = FormInputValue> =
	| { status: 'valid', inputValue: TInputValue, report?: unknown }
	| InvalidFieldValidationState<TInputValue>

export type FieldValidationState<TInputValue extends FormInputValue = FormInputValue> =
	| { status: 'unvalidated' }
	| { status: 'validating', inputValue: TInputValue, previousInvalid?: InvalidFieldValidationState<TInputValue> }
	| CompletedFieldValidationState<TInputValue>

/*
 * Form validation result types.
 */

export type FormValidationReports = Partial<Record<FormFieldId, unknown>>

export type ValidFormValidationResult<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
> = {
	valid: true
	inputValues: TInputValues
	domainValues: TDomainValues
	reports: FormValidationReports
}

export type InvalidFormValidationResult<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
> = {
	valid: false
	invalidFieldIds: FormFieldId[]
	inputValues: TInputValues
	domainValues: Partial<TDomainValues>
}

export type FormValidationResult<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
> = ValidFormValidationResult<TInputValues, TDomainValues> | InvalidFormValidationResult<TInputValues, TDomainValues>

/*
 * Form validation manager.
 */

export type FormValidationManagerOptions = {
	registry: FormFieldRegistry
	inputManager: FormInputManager
	interpretInput: InterpretInput
	onValidationChange?: () => void
}

export type FormValidationManager = {
	getFieldValidationState: (fieldId: FormFieldId) => FieldValidationState
	handleInputValueChange: (fieldId: FormFieldId) => void
	validateField: (fieldId: FormFieldId) => Promise<FieldValidationState>
	validateFields: (fieldIds: readonly FormFieldId[]) => Promise<FormValidationResult>
	validateSection: (sectionId: FormSectionId) => Promise<FormValidationResult>
	validateForm: () => Promise<FormValidationResult>
	cancelFieldValidation: (fieldId: FormFieldId) => void
	invalidateField: (fieldId: FormFieldId) => void
	invalidateAll: () => void
}
