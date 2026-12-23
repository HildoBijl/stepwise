import { describe, expect, it } from 'vitest'

import { asExpression } from '@step-wise/cas'

import { gradeFunctionSplit } from './grading.ts'

describe('gradeFunctionSplit', () => {
	it('accepts a common multiplier in a quotient containing an exponential function', () => {
		const f = asExpression('4x^2')
		const g = asExpression('2^x')
		expect(gradeFunctionSplit({ f: f.multiply(2), g: g.multiply(2) }, { f, g, h: f.divide(g) }, 'quotient').correct).toBe(true)
	})

	it('accepts reordered product factors with redistributed constants', () => {
		const f = asExpression('4x^2')
		const g = asExpression('2^x')
		expect(gradeFunctionSplit({ f: g.multiply(2), g: f.divide(2) }, { f, g, h: f.multiply(g) }, 'product').correct).toBe(true)
	})

	it('reports incompatible factors even when each is a plausible function', () => {
		const f = asExpression('4x^2')
		const g = asExpression('2^x')
		expect(gradeFunctionSplit({ f: f.multiply(2), g }, { f, g, h: f.divide(g) }, 'quotient')).toEqual({
			correct: false,
			report: {
				f: { correct: false, note: { code: 'splitMismatch' } },
				g: { correct: false, note: { code: 'splitMismatch' } },
			},
		})
	})
})
