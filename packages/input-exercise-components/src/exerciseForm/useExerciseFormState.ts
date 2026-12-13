import { useFormSnapshot, useFormStore } from '@step-wise/form'
import type { InputValueMap } from '@step-wise/input-interpretation'

// Hook to gather properties about the state of the exercise in the form.
export function useExerciseFormState() {
	const store = useFormStore<InputValueMap>()
	const { fieldIds, inputValues, isSubmitting } = useFormSnapshot()

	// Comparison checks.
	const areInputsEqual = (first: InputValueMap, second: Readonly<typeof inputValues>) => fieldIds.every(fieldId => Object.hasOwn(first, fieldId) && Object.hasOwn(second, fieldId) ? store.areInputValuesEqual(fieldId, first[fieldId], second[fieldId]) : Object.hasOwn(first, fieldId) === Object.hasOwn(second, fieldId))
	const matchesInput = (input: InputValueMap) => areInputsEqual(input, inputValues)

	// Return the form actions in an object. 
	return { store, fieldIds, inputValues, isSubmitting, areInputsEqual, matchesInput }
}
