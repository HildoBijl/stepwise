import type { ReactNode } from 'react'

import { deduplicate } from '@step-wise/js-utils'

import { type FieldValidationResult, type FormFieldId, type FormInputValue, areFieldInputValuesEqual } from '../fields/index.ts'
import type { FormInputValues } from '../input/index.ts'

import type { CompletedFieldValidationState, FieldValidationState, FormDomainValues, FormValidationManager, FormValidationManagerOptions, FormValidationResult } from './types.ts'

const DEFAULT_LIVE_VALIDATION_DEBOUNCE_MS = 250

// Define types for field value interpretation results.
type ValidInterpretation = { valid: true, inputValue: FormInputValue, domainValue: unknown }
type InvalidInterpretation = { valid: false, inputValue: FormInputValue, feedback?: ReactNode }
type Interpretation = ValidInterpretation | InvalidInterpretation

// Define a record type to store the validation state and associated data for each field.
type ValidationRecord = {
	inputValue: FormInputValue
	controller: AbortController
	promise?: Promise<FieldValidationState>
}

export function createValidationManager({ registry, inputManager, interpretInput, onValidationChange }: FormValidationManagerOptions): FormValidationManager {
	/*
	 * Maps to store the latest interpretation and validation state for each field.
	 */

	const interpretations = new Map<FormFieldId, Interpretation>()
	const validations = new Map<FormFieldId, ValidationRecord>()
	const completed = new Map<FormFieldId, CompletedFieldValidationState>()
	const liveValidationTimers = new Map<FormFieldId, ReturnType<typeof setTimeout>>()

	/*
	 * Removing on-going and completed validations.
	 */

	// Cancel any scheduled live validation for a specific field.
	const cancelScheduledValidation = (fieldId: FormFieldId): void => {
		clearTimeout(liveValidationTimers.get(fieldId))
		liveValidationTimers.delete(fieldId)
	}

	// Cancel any queued or running validation for a specific field.
	const cancelFieldValidation = (fieldId: FormFieldId): void => {
		cancelScheduledValidation(fieldId)
		validations.get(fieldId)?.controller.abort()
		validations.delete(fieldId)
	}

	// Invalidate the validation state of a specific field, aborting any ongoing validation and removing its record.
	const invalidateField: FormValidationManager['invalidateField'] = fieldId => {
		cancelFieldValidation(fieldId)
		completed.delete(fieldId)
		interpretations.delete(fieldId)
	}

	// Invalidate all fields, aborting any ongoing validations and clearing the validation records.
	const invalidateAll: FormValidationManager['invalidateAll'] = () => {
		liveValidationTimers.forEach(timer => clearTimeout(timer))
		liveValidationTimers.clear()
		validations.forEach(validation => validation.controller.abort())
		validations.clear()
		completed.clear()
		interpretations.clear()
	}

	/*
	 * Internal interpretation and validation handlers.
	 */

	// Internal helper to interpret the input value of a field, caching the result to avoid redundant interpretations for the same input value.
	const interpretField = (fieldId: FormFieldId, inputValue: FormInputValue): Interpretation => {
		// If the field's input value has already been interpreted and cached, return the cached interpretation.
		const { definition } = registry.requireField(fieldId)
		const cached = interpretations.get(fieldId)
		if (cached && areFieldInputValuesEqual(definition, cached.inputValue, inputValue)) return cached

		// Attempt to interpret the field's input value using the provided interpretInput function, handling any errors that may occur during interpretation.
		let interpretation: Interpretation
		try {
			const domainValues = interpretInput({ [fieldId]: inputValue })
			if (!Object.hasOwn(domainValues, fieldId)) throw new Error(`Input interpretation did not return a DomainValue for form field "${fieldId}".`)
			interpretation = { valid: true, inputValue, domainValue: domainValues[fieldId] }
		} catch (error) {
			interpretation = { valid: false, inputValue, feedback: definition.getInterpretationErrorFeedback?.(error) }
		}
		interpretations.set(fieldId, interpretation)
		return interpretation
	}

	// Internal helper to validate a field that has already been successfully interpreted, performing domain value validation if applicable and updating the validation state accordingly.
	const validateInterpretedField = (fieldId: FormFieldId, interpretation: ValidInterpretation, inputValues: FormInputValues, domainValues: FormDomainValues): Promise<FieldValidationState> => {
		// If the field's input is the same as the ongoing validation, return the ongoing validation promise.
		const { definition } = registry.requireField(fieldId)
		const pending = validations.get(fieldId)
		if (pending?.promise && areFieldInputValuesEqual(definition, pending.inputValue, interpretation.inputValue)) return pending.promise

		// If the field's input is the same as the last completed validation result, return this result.
		cancelFieldValidation(fieldId)
		const lastCompleted = completed.get(fieldId)
		if (lastCompleted && areFieldInputValuesEqual(definition, lastCompleted.inputValue, interpretation.inputValue)) return Promise.resolve(lastCompleted)

		// If the field does not have a domain value validator, mark it as valid and store the validation state without performing any further validation.
		if (!definition.validateDomainValue) {
			const state = { status: 'valid', inputValue: interpretation.inputValue } as const
			completed.set(fieldId, state)
			return Promise.resolve(state)
		}

		// Run the domain value validator for the field, adding an AbortController signal to allow for cancellation of the validation.
		const controller = new AbortController()
		const record: ValidationRecord = { inputValue: interpretation.inputValue, controller }
		validations.set(fieldId, record)
		const promise = (async (): Promise<FieldValidationState> => {
			try {
				const result = await definition.validateDomainValue!({
					fieldId,
					inputState: inputManager.getFieldInputState(fieldId),
					inputValue: interpretation.inputValue,
					domainValue: interpretation.domainValue,
					inputValues,
					domainValues,
					signal: controller.signal,
				} as never)
				return finishFieldValidation(fieldId, record, result)
			} catch (error) {
				if (controller.signal.aborted || validations.get(fieldId) !== record) return { status: 'unvalidated' } as const
				validations.delete(fieldId)
				throw error
			}
		})()
		record.promise = promise
		return promise
	}

	// Internal helper to finalize the validation of a field by checking if the validation is still relevant (i.e., not aborted and still matches the current input value) and updating the validation state accordingly.
	const finishFieldValidation = (fieldId: FormFieldId, record: ValidationRecord, result: FieldValidationResult): FieldValidationState => {
		// If the validation was aborted or the input value has changed since the validation started, return an unvalidated state.
		if (record.controller.signal.aborted || validations.get(fieldId) !== record) return { status: 'unvalidated' }
		const { definition } = registry.requireField(fieldId)
		const currentInputValue = inputManager.getFieldInputValue(fieldId)
		if (!areFieldInputValuesEqual(definition, record.inputValue, currentInputValue)) {
			validations.delete(fieldId)
			return { status: 'unvalidated' }
		}

		// Update the validation state based on the result of the domain value validation, storing the new state in the validations map.
		const state: CompletedFieldValidationState = result.valid
			? { status: 'valid', inputValue: record.inputValue, report: result.report }
			: { status: 'invalid', inputValue: record.inputValue, feedback: result.feedback }
		validations.delete(fieldId)
		completed.set(fieldId, state)
		return state
	}

	// Internal helper to validate multiple fields by interpreting their input values, performing domain value validation if applicable, and returning a FormValidationResult that summarizes the validation outcomes for all specified fields.
	const performValidation: FormValidationManager['validateFields'] = async fieldIds => {
		// Only active fields can be validated.
		const uniqueFieldIds = deduplicate(fieldIds)
		for (const fieldId of uniqueFieldIds) {
			if (registry.requireField(fieldId).registrationCount === 0) throw new Error(`Cannot validate inactive form field "${fieldId}".`)
		}
		uniqueFieldIds.forEach(cancelScheduledValidation)

		// Get the input and domain values for all active fields, to pass along with the domain validation functions.
		const inputValues = inputManager.getInputValues()
		const interpretationsByField = new Map(Object.entries(inputValues).map(([fieldId, inputValue]) => [fieldId, interpretField(fieldId, inputValue)]))
		const domainValues = Object.fromEntries([...interpretationsByField].flatMap(([fieldId, interpretation]) => interpretation.valid ? [[fieldId, interpretation.domainValue]] : []))

		// Validate each field, either performing domain value validation for valid interpretations or marking the field as invalid for failed interpretations.
		const states = await Promise.all(uniqueFieldIds.map(fieldId => {
			const interpretation = interpretationsByField.get(fieldId)!
			if (interpretation.valid) return validateInterpretedField(fieldId, interpretation, inputValues, domainValues)
			cancelFieldValidation(fieldId)
			const state = { status: 'invalid', inputValue: interpretation.inputValue, feedback: interpretation.feedback } as const
			completed.set(fieldId, state)
			return state
		}))

		// Construct a FormValidationResult that summarizes the validation outcomes for all specified fields. If anything changed, mark the field as unvalidated.
		const currentStates = states.map((state, index): FieldValidationState => {
			const fieldId = uniqueFieldIds[index]
			const field = registry.getField(fieldId)
			return field?.registrationCount && areFieldInputValuesEqual(field.definition, inputValues[fieldId], inputManager.getFieldInputValue(fieldId)) ? state : { status: 'unvalidated' }
		})
		return createFormValidationResult(uniqueFieldIds, inputValues, domainValues, currentStates)
	}

	/*
	 * Get-functions: obtain validation info.
	 */

	// Retrieve the current validation state of a field, considering its input value and any ongoing validation.
	const getFieldValidationState: FormValidationManager['getFieldValidationState'] = fieldId => {
		const { definition } = registry.requireField(fieldId)
		const inputValue = inputManager.getFieldInputValue(fieldId)
		const lastCompleted = completed.get(fieldId)
		if (lastCompleted && areFieldInputValuesEqual(definition, lastCompleted.inputValue, inputValue)) return lastCompleted
		const pending = validations.get(fieldId)
		if (liveValidationTimers.has(fieldId) || (pending && areFieldInputValuesEqual(definition, pending.inputValue, inputValue))) {
			const previousInvalid = definition.liveValidation && lastCompleted?.status === 'invalid' ? lastCompleted : undefined
			return { status: 'validating', inputValue, ...(previousInvalid ? { previousInvalid } : {}) }
		}
		return { status: 'unvalidated' }
	}

	/*
	 * External-facing validation functions.
	 */

	// Handle changes to a field's input value, canceling any ongoing validation and scheduling live validation if applicable.
	const handleInputValueChange: FormValidationManager['handleInputValueChange'] = fieldId => {
		// Mark the previous validation as obsolete.
		cancelFieldValidation(fieldId)

		// If the field has already been validated, or if it does not have live validation enabled, do not schedule a new validation.
		const field = registry.getField(fieldId)
		const live = field?.definition.liveValidation
		if (!field?.registrationCount || !live || getFieldValidationState(fieldId).status !== 'unvalidated') return

		// Schedule live validation for the field after a debounce period.
		if (field.definition.isInputValueEmpty?.(inputManager.getFieldInputValue(fieldId) as never)) return
		const debounceMs = live === true ? undefined : live.debounceMs
		liveValidationTimers.set(fieldId, setTimeout(() => {
			liveValidationTimers.delete(fieldId)
			if (!registry.getField(fieldId)?.registrationCount) return
			void validateField(fieldId).catch(error => console.error('Live field validation failed:', error))
		}, debounceMs ?? DEFAULT_LIVE_VALIDATION_DEBOUNCE_MS))
	}

	// Publish changes when a check begins and again when it settles.
	const validateFields: FormValidationManager['validateFields'] = async fieldIds => {
		const validation = performValidation(fieldIds)
		onValidationChange?.()
		try {
			return await validation
		} finally {
			onValidationChange?.()
		}
	}

	// Validate a single field.
	const validateField: FormValidationManager['validateField'] = async fieldId => {
		await validateFields([fieldId])
		return registry.getField(fieldId) ? getFieldValidationState(fieldId) : { status: 'unvalidated' }
	}

	// Validate all fields in a specific section, or in the entire form.
	const validateSection: FormValidationManager['validateSection'] = sectionId => validateFields(registry.getSectionFieldIds(sectionId))
	const validateForm: FormValidationManager['validateForm'] = () => validateFields(registry.getFieldIds())

	// Return the validation manager interface with the defined methods for field validation and state management.
	return {
		getFieldValidationState,
		handleInputValueChange,
		validateField,
		validateFields,
		validateSection,
		validateForm,
		cancelFieldValidation,
		invalidateField,
		invalidateAll,
	}
}

// Create a FormValidationResult from the provided field IDs, input values, domain values, and validation states.
function createFormValidationResult(
	fieldIds: FormFieldId[],
	contextInputValues: FormInputValues,
	contextDomainValues: FormDomainValues,
	states: FieldValidationState[],
): FormValidationResult {
	// Only include values for the requested fields in the result.
	const inputValues = Object.fromEntries(fieldIds.map(fieldId => [fieldId, contextInputValues[fieldId]]))
	const domainValues = Object.fromEntries(fieldIds.flatMap(fieldId => Object.hasOwn(contextDomainValues, fieldId) ? [[fieldId, contextDomainValues[fieldId]]] : []))

	// Identify any fields that are invalid based on their validation states.
	const invalidFieldIds = fieldIds.filter((_, index) => states[index]?.status !== 'valid')
	if (invalidFieldIds.length > 0) return { valid: false, invalidFieldIds, inputValues, domainValues }

	// If all fields are valid, construct a reports object containing any validation reports for the fields.
	const reports = Object.fromEntries(fieldIds.flatMap((fieldId, index) => {
		const state = states[index]
		return state?.status === 'valid' && state.report !== undefined ? [[fieldId, state.report]] : []
	}))
	return { valid: true, inputValues, domainValues, reports }
}
