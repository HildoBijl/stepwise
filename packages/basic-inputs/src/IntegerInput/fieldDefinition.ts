import type { FormFieldDefinition } from '@step-wise/form'
import { type IntegerInputValue, IntegerType } from '@step-wise/value-types'

import { invalidIntegerFeedback, nonNegativeIntegerFeedback } from './messages.tsx'

// The field definition to be given to the form.
const integerFieldDefinition: FormFieldDefinition<string, IntegerInputValue, number> = {
	defaultInputValue: { type: IntegerType, value: '' },
	normalizeInput: value => ({ type: IntegerType, value }),
	hydrateInput: ({ value }) => value,
	getInterpretationErrorFeedback: () => invalidIntegerFeedback,
}

// The field definition to be given to the form for non-negative integers.
const nonNegativeIntegerFieldDefinition: FormFieldDefinition<string, IntegerInputValue, number> = {
	...integerFieldDefinition,
	validateDomainValue: ({ domainValue }) => domainValue < 0
		? { valid: false, feedback: nonNegativeIntegerFeedback }
		: { valid: true },
}

// Get the field definition for the given integer type.
export function getIntegerFieldDefinition(positive: boolean): FormFieldDefinition<string, IntegerInputValue, number> {
	return positive ? nonNegativeIntegerFieldDefinition : integerFieldDefinition
}
