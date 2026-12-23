import { deepEqual, shallowEqualObjects } from '@step-wise/js-utils'

import { type AnyFormFieldDefinition, type FormFieldId, type FormInputValue, areFieldInputValuesEqual, createFieldRegistry } from '../fields/index.ts'
import { type FieldInputUpdate, type FormInputValues, type InitialInputUpdatePolicy, type InputStateUpdater, createInputManager } from '../input/index.ts'
import { type FormDomainValues, type InterpretInputValue, createInterpretationManager } from '../interpretation/index.ts'
import { type FormValidationResult, createValidationManager } from '../validation/index.ts'
import { createSubmissionManager } from '../submission/index.ts'

import type { FormStore, FormStoreOptions, FormStoreSnapshot } from './types.ts'

export function createFormStore<
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
	TResult = void,
>({ initialInputValues, interpretInputValue, onSubmit }: FormStoreOptions<TInputValues, TDomainValues, TResult>): FormStore<TInputValues, TDomainValues, TResult> {
	/*
	 * Set up the field registry and managers.
	 */

	const registry = createFieldRegistry()
	const inputManager = createInputManager({ registry, initialInputValues })
	const interpretationManager = createInterpretationManager(registry, interpretInputValue as InterpretInputValue)
	const validationManager = createValidationManager({ registry, inputManager, interpretationManager, onValidationChange: () => emit() })
	const submissionManager = createSubmissionManager({
		validateForm: ({ sectionIds } = {}) => {
			if (sectionIds === undefined) return validateForm()
			return validationManager.validateFields(sectionIds.flatMap(registry.getSectionFieldIds)) as Promise<FormValidationResult<TInputValues, TDomainValues>>
		},
		onSubmit,
	})

	/*
	 * Subscription management.
	 */

	// Subscribe a listener to be notified of state changes in the form store. Returns an unsubscribe function to remove the listener.
	const listeners = new Set<() => void>()
	const subscribe = (listener: () => void): (() => void) => {
		listeners.add(listener)
		return () => listeners.delete(listener)
	}

	// Register a field in the form store, initializing its input state and setting up validation. Returns an unregister function to remove the field from the store.
	const registerField: FormStore<TInputValues, TDomainValues, TResult>['registerField'] = (fieldId, definition, sectionId) => {
		// Register the field in the registry, initialize its input state (also if it remounts, since hydration may be different) and emit the state change.
		const previousDefinition = registry.getField(fieldId)?.definition
		const unregister = registry.registerField(fieldId, definition as AnyFormFieldDefinition, sectionId)
		if (previousDefinition && registry.requireField(fieldId).definition !== previousDefinition) {
			inputManager.rehydrateFieldInput(fieldId)
			validationManager.invalidateField(fieldId)
		} else inputManager.initializeField(fieldId)
		emit()

		// Return an unregister function.
		let registered = true
		return () => {
			if (!registered) return
			registered = false
			unregister()
			const field = registry.getField(fieldId)
			if (!field) {
				validationManager.invalidateField(fieldId)
				inputManager.removeFieldInput(fieldId)
			} else if (field.registrationCount === 0) {
				validationManager.cancelFieldValidation(fieldId)
			}
			emit()
		}
	}

	/*
	 * State management.
	 */

	// Create a snapshot of the current state of the form store, including field IDs, input states, input values, validation states, and submission status. This snapshot is used to provide a consistent view of the form's state to external components.
	const createSnapshot = (): FormStoreSnapshot => {
		const fieldIds = registry.getFieldIds()
		const inputValues = inputManager.getInputValues()
		const previousInputValues = snapshot?.inputValues
		return Object.freeze({
			fieldIds: Object.freeze(fieldIds),
			inputStates: Object.freeze(inputManager.getInputStates()),
			inputValues: previousInputValues && shallowEqualObjects(previousInputValues, inputValues) ? previousInputValues : Object.freeze(inputValues),
			validationStates: Object.freeze(Object.fromEntries(fieldIds.map(fieldId => [fieldId, validationManager.getFieldValidationState(fieldId)]))),
			isSubmitting: submissionManager.getIsSubmitting(),
		})
	}

	// Update the snapshot and notify listeners.
	let snapshot: FormStoreSnapshot
	const emit = (): void => {
		snapshot = createSnapshot()
		Array.from(listeners).forEach(listener => listener())
	}

	// Return the current snapshot of the form store, providing a read-only view of the form's state.
	const getSnapshot = (): FormStoreSnapshot => snapshot

	/*
	 * Domain value reads.
	 */

	// Get the domain value for a specific field.
	const getFieldDomainValue: FormStore<TInputValues, TDomainValues, TResult>['getFieldDomainValue'] = (fieldId, inputValue) => {
		if (!registry.getField(fieldId)?.registrationCount) return undefined
		const interpretation = interpretationManager.interpretField(fieldId, inputValue === undefined ? inputManager.getFieldInputValue(fieldId) : inputValue)
		return interpretation.valid ? interpretation.domainValue as TDomainValues[typeof fieldId] : undefined
	}

	// Get the domain values for the entire form.
	const getFormDomainValues = (inputValues = inputManager.getInputValues()): Partial<TDomainValues> => interpretationManager.interpretFields(inputValues).domainValues as Partial<TDomainValues>

	/*
	 * Input modifications.
	 */

	// Internal helper function to apply multiple input updates.
	const applyInputUpdates = (updates: FieldInputUpdate[]): void => {
		updates.forEach(update => {
			if (update.inputValueChanged) validationManager.handleInputValueChange(update.fieldId)
		})
		if (updates.some(update => update.inputStateChanged || update.inputValueChanged)) emit()
	}

	// Set the input state or value of a specific field, or set/patch/reset the input values of the form, while managing validation and emitting state changes as necessary.
	const setFieldInputState = (fieldId: FormFieldId, update: InputStateUpdater): void => applyInputUpdates([inputManager.setFieldInputState(fieldId, update)])
	const setFieldInputValue = (fieldId: FormFieldId, inputValue: FormInputValue): void => applyInputUpdates([inputManager.setFieldInputValue(fieldId, inputValue)])
	const rehydrateFieldInput = (fieldId: FormFieldId): void => applyInputUpdates([inputManager.rehydrateFieldInput(fieldId)])
	const setInputValues = (inputValues: FormInputValues): void => applyInputUpdates(inputManager.setInputValues(inputValues))
	const patchInputValues = (inputValues: FormInputValues): void => applyInputUpdates(inputManager.patchInputValues(inputValues))
	const resetInputValues = (inputValues?: FormInputValues): void => applyInputUpdates(inputManager.resetInputValues(inputValues))
	const updateInitialInputValues = (inputValues: FormInputValues, policy?: InitialInputUpdatePolicy): void => applyInputUpdates(inputManager.updateInitialInputValues(inputValues, policy))

	// Check if input values are equal.
	const areInputValuesEqual: FormStore['areInputValuesEqual'] = (fieldId, first, second) => {
		const definition = registry.getField(fieldId)?.definition
		return definition ? areFieldInputValuesEqual(definition, first, second) : deepEqual(first, second)
	}

	/*
	 * Validation operations.
	 */

	const { validateField, validateSection } = validationManager

	// Make sure the whole form is validated.
	const validateForm = (): Promise<FormValidationResult<TInputValues, TDomainValues>> => validationManager.validateForm() as Promise<FormValidationResult<TInputValues, TDomainValues>>

	// Remove all validation info from the form.
	const invalidateFormValidation = (): void => {
		validationManager.invalidateAll()
		emit()
	}

	/*
	 * Submission operations.
	 */

	// Submit the form through the submission manager.
	const submit: FormStore<TInputValues, TDomainValues, TResult>['submit'] = async options => {
		const submission = submissionManager.submit(options)
		emit()
		try {
			return await submission
		} finally {
			emit()
		}
	}

	/*
	 * Finalization.
	 */

	// Create the initial snapshot of the form store.
	snapshot = createSnapshot()

	// Return the form store interface with methods for field registration, state management, input modifications, validation operations, and submission operations.
	return {
		subscribe,
		registerField,
		getSnapshot,
		getSectionFieldIds: registry.getSectionFieldIds,
		getFieldDomainValue,
		getFormDomainValues,
		setFieldInputState,
		setFieldInputValue,
		rehydrateFieldInput,
		setInputValues,
		patchInputValues,
		resetInputValues,
		updateInitialInputValues,
		areInputValuesEqual,
		validateField,
		validateSection,
		validateForm,
		invalidateFormValidation,
		submit,
	}
}
