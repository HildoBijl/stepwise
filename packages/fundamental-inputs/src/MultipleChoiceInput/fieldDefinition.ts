import type { FormFieldDefinition } from '@step-wise/form'
import { type MultipleChoiceInputValue, type MultipleChoiceSelection, MultipleChoiceType, multipleChoiceEqualityAdapter } from '@step-wise/value-types'

import { invalidChoiceFeedback, missingChoiceFeedback, missingMultipleChoicesFeedback } from './messages.tsx'

type MultipleChoiceFieldDefinition = FormFieldDefinition<MultipleChoiceSelection, MultipleChoiceInputValue, MultipleChoiceSelection>

// Set up the field definition needed to register this input field to the form.
export function createMultipleChoiceFieldDefinition(multiple: boolean, required: boolean, availableIndices: readonly number[]): MultipleChoiceFieldDefinition {
	const available = new Set(availableIndices)
	return {
		defaultInputValue: { type: MultipleChoiceType, value: [] },
		normalizeInput: value => ({ type: MultipleChoiceType, value }),
		hydrateInput: inputValue => inputValue.value,
		areInputValuesEqual: ({ value: first }, { value: second }) => Object.is(first, second) || (Array.isArray(first) && Array.isArray(second) && multipleChoiceEqualityAdapter.isValue(first) && multipleChoiceEqualityAdapter.isValue(second) && multipleChoiceEqualityAdapter.areEqual(first, second)),
		isInputValueEmpty: ({ value }) => Array.isArray(value) && value.length === 0,
		getInterpretationErrorFeedback: () => invalidChoiceFeedback,
		validateDomainValue: ({ domainValue }) => {
			if (Array.isArray(domainValue) && domainValue.length === 0) return required ? { valid: false, feedback: multiple ? missingMultipleChoicesFeedback : missingChoiceFeedback } : { valid: true }
			const indices = Array.isArray(domainValue) ? domainValue : [domainValue]
			if (multiple !== Array.isArray(domainValue) || indices.some(index => !available.has(index))) return { valid: false, feedback: invalidChoiceFeedback }
			return { valid: true }
		},
	}
}

// Check a given mapping, or create one if it doesn't exist.
export function resolveMultipleChoiceMapping(choiceCount: number, mapping?: readonly number[]): readonly number[] {
	if (!mapping) return Array.from({ length: choiceCount }, (_, index) => index)
	const seen = new Set<number>()
	for (const index of mapping) {
		if (!Number.isInteger(index) || index < 0 || index >= choiceCount || seen.has(index)) throw new Error('MultipleChoiceInput mapping must contain unique, valid choice indices.')
		seen.add(index)
	}
	return mapping
}
