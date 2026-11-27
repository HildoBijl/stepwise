import { describe, expectTypeOf, it } from 'vitest'

import type { InterpretInputValue } from '../interpretation/index.ts'

import type { FormValidationResult } from './types.ts'

type IntegerInputValue = { type: 'Integer', value: string }
type InputValues = { answer: IntegerInputValue }
type DomainValues = { answer: number }

describe('validation contracts', () => {
	it('types interpretation of a single input value', () => {
		const interpretInputValue: InterpretInputValue<IntegerInputValue, number> = inputValue => Number(inputValue.value)
		expectTypeOf(interpretInputValue).parameters.toEqualTypeOf<[IntegerInputValue]>()
		expectTypeOf(interpretInputValue).returns.toEqualTypeOf<number>()
	})

	it('discriminates validation results', () => {
		type Validation = FormValidationResult<InputValues, DomainValues>

		expectTypeOf<Extract<Validation, { valid: true }>['domainValues']>().toEqualTypeOf<DomainValues>()
		expectTypeOf<Extract<Validation, { valid: false }>['domainValues']>().toEqualTypeOf<Partial<DomainValues>>()
	})
})
