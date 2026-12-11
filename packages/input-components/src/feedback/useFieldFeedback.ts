import { useContext, useSyncExternalStore } from 'react'

import { type FieldValidationState, type FormFieldId, useFormStore } from '@step-wise/form'

import type { FieldFeedback } from './types.ts'
import { FeedbackContext } from './FeedbackProvider.tsx'

// Obtain feedback for the field with the given ID by combining validation feedback and grading feedback.
export function useFieldFeedback(fieldId: FormFieldId, validationState: FieldValidationState, feedbackDependencies: readonly FormFieldId[] = []): FieldFeedback | undefined {
	// Load in grading feedback and verify that it's still valid.
	const store = useFormStore()
	const { snapshot, dependencyInputValues } = useContext(FeedbackContext) ?? {}
	const getGradingFeedback = () => {
		// If there is no feedback, or if the field has no value, then don't return any feedback.
		if (!snapshot || !Object.hasOwn(snapshot.feedback, fieldId)) return undefined
		const { inputValues } = store.getSnapshot()
		if (!Object.hasOwn(inputValues, fieldId)) return undefined

		// If the field's value and all its dependencies' values match, return the feedback.
		const matches = (id: FormFieldId) => {
			if (!Object.hasOwn(snapshot.inputValues, id)) return false
			const currentValues = Object.hasOwn(inputValues, id) ? inputValues : dependencyInputValues
			return currentValues !== undefined && Object.hasOwn(currentValues, id) && store.areInputValuesEqual(id, currentValues[id], snapshot.inputValues[id])
		}
		return matches(fieldId) && feedbackDependencies.every(matches) ? snapshot.feedback[fieldId] : undefined
	}
	const gradingFeedback = useSyncExternalStore(store.subscribe, getGradingFeedback, getGradingFeedback)

	// When the validation hasn't passed, show validation feedback.
	if (validationState.status === 'invalid') return { type: 'validation', inputValue: validationState.inputValue, message: validationState.feedback, stale: false, ...(validationState.details === undefined ? {} : { details: validationState.details }) }
	if (validationState.status === 'validating' && validationState.previousInvalid) return { type: 'validation', inputValue: validationState.previousInvalid.inputValue, message: validationState.previousInvalid.feedback, stale: true }

	// On a valid input, show any potential grading feedback.
	return gradingFeedback ? { type: 'grading', inputValue: snapshot?.inputValues[fieldId], result: gradingFeedback } : undefined
}
