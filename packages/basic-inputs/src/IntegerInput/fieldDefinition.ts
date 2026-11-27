import type { FormFieldDefinition } from '@step-wise/form'
import { type IntegerInputValue, IntegerType } from '@step-wise/value-types'

import { invalidIntegerFeedback, nonNegativeIntegerFeedback } from './messages.tsx'

// The field definition to be given to the form.
const integerFieldDefinition: FormFieldDefinition<string, IntegerInputValue, number> = {
	defaultInputValue: { type: IntegerType, value: '' },
	normalizeInput: value => ({ type: IntegerType, value }),
	hydrateInput: ({ value }) => value,
	isInputValueEmpty: ({ value }) => value === '',
	getInterpretationErrorFeedback: () => invalidIntegerFeedback,
}

// The field definition to be given to the form for non-negative integers.
const nonNegativeIntegerFieldDefinition: FormFieldDefinition<string, IntegerInputValue, number> = {
	...integerFieldDefinition,
	validateDomainValue: ({ domainValue }) => domainValue < 0
		? { valid: false, feedback: nonNegativeIntegerFeedback }
		: { valid: true },
}

type IntegerFieldDefinition = FormFieldDefinition<string, IntegerInputValue, number>
export type IntegerDomainValidator = NonNullable<IntegerFieldDefinition['validateDomainValue']>

export function getIntegerFieldDefinition(positive: boolean, liveValidation: boolean, debounceMs: number | undefined, validateDomainValue?: IntegerDomainValidator): IntegerFieldDefinition {
	const base = positive ? nonNegativeIntegerFieldDefinition : integerFieldDefinition
	if (!liveValidation && !validateDomainValue) return base

	return {
		...base,
		...(liveValidation && { liveValidation: { debounceMs } }),
		...(validateDomainValue && {
			validateDomainValue: data => {
				if (positive && data.domainValue < 0) return { valid: false, feedback: nonNegativeIntegerFeedback }
				return validateDomainValue(data)
			},
		}),
	}
}
