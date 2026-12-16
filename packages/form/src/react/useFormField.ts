import { useCallback, useContext, useEffect, useMemo } from 'react'

import type { FormFieldDefinition, FormFieldId, FormInputValue, FormSectionId } from '../fields/index.ts'
import type { FormInputValues } from '../input/index.ts'
import type { FormDomainValues } from '../interpretation/index.ts'
import type { FieldValidationState } from '../validation/index.ts'

import { useFormStore } from './context.tsx'
import { FormScopeContext } from './formScope.ts'
import { useFormSnapshot } from './useFormSnapshot.ts'

export type FieldInputStateUpdater<TInputState> = TInputState | ((current: TInputState) => TInputState)

export type FormFieldController<TInputState, TInputValue extends FormInputValue> = {
	inputState: TInputState
	inputValue: TInputValue
	readOnly: boolean
	displayOnly: boolean
	validationState: FieldValidationState<TInputValue>
	setInputState: (update: FieldInputStateUpdater<TInputState>) => void
	setInputValue: (inputValue: TInputValue) => void
	validate: () => Promise<FieldValidationState<TInputValue>>
}

export type UseFormFieldOptions = {
	sectionId?: FormSectionId
	readOnly?: boolean
	displayOnly?: boolean
}

// Hook to access a form field's state and operations.
export function useFormField<
	TInputState,
	TInputValue extends FormInputValue,
	TDomainValue = unknown,
	TInputValues extends FormInputValues = FormInputValues,
	TDomainValues extends FormDomainValues = FormDomainValues,
>(
	fieldId: FormFieldId,
	definition: FormFieldDefinition<TInputState, TInputValue, TDomainValue, TInputValues, TDomainValues>,
	{ sectionId, readOnly = false, displayOnly = false }: UseFormFieldOptions = {},
): FormFieldController<TInputState, TInputValue> {
	// Access the form store, the form scope and the form snapshot.
	const store = useFormStore<TInputValues, TDomainValues>()
	const scope = useContext(FormScopeContext)
	const snapshot = useFormSnapshot()

	// Determine some fundamental field properties.
	const effectiveSectionId = sectionId ?? scope.sectionId
	const effectiveDisplayOnly = displayOnly || scope.displayOnly
	const defaultInputState = useMemo(() => definition.hydrateInput(definition.defaultInputValue), [definition])
	const registered = Object.hasOwn(snapshot.inputValues, fieldId)

	// Register the field with the form store when the component mounts, and unregister it when it unmounts.
	useEffect(() => store.registerField(fieldId, definition, effectiveSectionId), [store, fieldId, definition, effectiveSectionId])

	// Create callbacks to set the field's input state and input value, and to validate the field.
	const setInputState = useCallback((update: FieldInputStateUpdater<TInputState>) => {
		store.setFieldInputState(fieldId, update as never)
	}, [store, fieldId])
	const setInputValue = useCallback((inputValue: TInputValue) => {
		store.setFieldInputValue(fieldId, inputValue)
	}, [store, fieldId])
	const validate = useCallback(async () => {
		return await store.validateField(fieldId) as FieldValidationState<TInputValue>
	}, [store, fieldId])

	// Return the field's input state, input value, validation state, and the callbacks to set them and validate the field.
	return {
		inputState: registered ? snapshot.inputStates[fieldId] as TInputState : defaultInputState,
		inputValue: registered ? snapshot.inputValues[fieldId] as TInputValue : definition.defaultInputValue,
		readOnly: readOnly || scope.readOnly || effectiveDisplayOnly,
		displayOnly: effectiveDisplayOnly,
		validationState: registered ? snapshot.validationStates[fieldId] as FieldValidationState<TInputValue> : { status: 'unvalidated' },
		setInputState,
		setInputValue,
		validate,
	}
}
