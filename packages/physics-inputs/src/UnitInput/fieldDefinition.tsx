import type { FormFieldDefinition } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import type { Unit } from '@step-wise/physics-core'
import { type UnitInputValue, UnitType } from '@step-wise/physics-value-types'

import { hydrateUnit, isFactorPowerValid, normalizeUnit } from './draft.ts'

export const unitMessages = { folder: ['packages', 'inputs'], catalog: 'physics', group: ['unit'], allowMissingProvider: true } as const

type UnitFieldDefinition = FormFieldDefinition<string, UnitInputValue, Unit>
export type UnitDomainValidator = NonNullable<UnitFieldDefinition['validateDomainValue']>

// Set up the definition for a UnitField to give to the Form.
export function createUnitFieldDefinition(required: boolean, validateDomainValue?: UnitDomainValidator): UnitFieldDefinition {
	return {
		defaultInputValue: { type: UnitType, value: {} },
		hydrateInput: ({ value }) => hydrateUnit(value),
		normalizeInput: draft => ({ type: UnitType, value: normalizeUnit(draft) }),
		isInputValueEmpty: ({ value }) => !value.numerator?.length && !value.denominator?.length,
		getInterpretationErrorFeedback: error => {
			const code = error instanceof Error && 'code' in error ? error.code : undefined
			if (code === 'EmptyUnitFactor') return <Translation {...unitMessages} id="missingFactor">Fill in the missing unit factor.</Translation>
			if (code === 'InvalidPower' || code === 'MinusSign') {
				return <Translation {...unitMessages} id="invalidPower">Enter a positive whole number as the unit exponent.</Translation>
			}
			return <Translation {...unitMessages} id="invalid">Enter a valid unit.</Translation>
		},
		validateDomainValue: data => {
			if (required && data.domainValue.isEmpty()) return { valid: false, feedback: <Translation {...unitMessages} id="required">Enter a unit.</Translation> }
			const { numerator = [], denominator = [] } = data.inputValue.value
			if ([...numerator, ...denominator].some(({ power }) => power && !isFactorPowerValid(power))) {
				return { valid: false, feedback: <Translation {...unitMessages} id="invalidPower">Enter a positive whole number as the unit exponent.</Translation> }
			}
			return validateDomainValue?.(data) ?? { valid: true }
		},
	}
}
