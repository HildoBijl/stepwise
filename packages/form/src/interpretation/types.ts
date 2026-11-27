import type { FormFieldId, FormInputValue } from '../fields/index.ts'
import type { FormInputValues } from '../input/index.ts'

// The domain value type within the form.
export type FormDomainValues = Record<FormFieldId, unknown>

// The form of the interpret function.
export type InterpretInputValue<TInputValue extends FormInputValue = FormInputValue, TDomainValue = unknown> = (inputValue: TInputValue) => TDomainValue

// Types to describe the result of an interpretation.
export type ValidInterpretation = { valid: true, inputValue: FormInputValue, domainValue: unknown }
export type InvalidInterpretation = { valid: false, inputValue: FormInputValue, error: unknown }
export type FieldInterpretation = ValidInterpretation | InvalidInterpretation

// The full Interpretation Manager.
export type FormInterpretationManager = {
	interpretField: (fieldId: FormFieldId, inputValue: FormInputValue) => FieldInterpretation
	interpretFields: (inputValues: FormInputValues) => {
		interpretations: Map<FormFieldId, FieldInterpretation>
		domainValues: FormDomainValues
	}
	invalidateField: (fieldId: FormFieldId) => void
	invalidateAll: () => void
}
