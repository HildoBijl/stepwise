import { describe, expect, test } from 'vitest'

import { fraction, sum } from '../../construction/index.ts'
import { asExpression } from '../../../expressions/Expression.ts'

import { nodeToInputValue } from './toInputValue.ts'

describe('nodeToInputValue', () => {
	test('creates an expression input value with settings', () => {
		const value = nodeToInputValue(sum(fraction('x', 2), 1), {}, { angleUnit: 'degrees' })
		expect(value.type).toBe('Expression')
		expect(value.expressionSettings).toEqual({ angleUnit: 'degrees' })
		expect(value.value.length).toBeGreaterThan(0)
	})

	test.each(['e^x*log[2](x)', 'e^x*root[3](x)', 'e*log[2](x)', 'log[2](sin(x)/x^3)'])('round-trips %s through the input value', source => {
		const expression = asExpression(source)
		expect(asExpression(expression.toInputValue()).equals(expression)).toBe(true)
	})
})
