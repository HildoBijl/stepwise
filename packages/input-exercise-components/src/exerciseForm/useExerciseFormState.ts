import { type FormSectionId, useFormSnapshot, useFormStore } from '@step-wise/form'
import type { InputValueMap } from '@step-wise/input-interpretation'

// Hook to gather properties about the state of the exercise in the form.
export function useExerciseFormState(sectionIds?: readonly FormSectionId[]) {
	const store = useFormStore<InputValueMap>()
	const { fieldIds: registeredFieldIds, inputValues: allInputValues, isSubmitting } = useFormSnapshot()
	const fieldIds = sectionIds === undefined ? registeredFieldIds : [...new Set(sectionIds.flatMap(store.getSectionFieldIds))]
	const inputValues = sectionIds === undefined ? allInputValues : Object.fromEntries(fieldIds.filter(id => Object.hasOwn(allInputValues, id)).map(id => [id, allInputValues[id]]))

	// Comparison checks.
	const areInputsEqual = (first: InputValueMap, second: InputValueMap) => {
		const submittedFieldIds = Object.keys(first)
		return submittedFieldIds.length === Object.keys(second).length && submittedFieldIds.every(fieldId =>
			Object.hasOwn(second, fieldId) && store.areInputValuesEqual(fieldId, first[fieldId], second[fieldId]))
	}
	const matchesInput = (input: InputValueMap) => fieldIds.every(fieldId => Object.hasOwn(input, fieldId) && Object.hasOwn(inputValues, fieldId)
		? store.areInputValuesEqual(fieldId, input[fieldId], inputValues[fieldId])
		: Object.hasOwn(input, fieldId) === Object.hasOwn(inputValues, fieldId))

	// Return the form actions in an object.
	return { store, fieldIds, inputValues, isSubmitting, areInputsEqual, matchesInput }
}
