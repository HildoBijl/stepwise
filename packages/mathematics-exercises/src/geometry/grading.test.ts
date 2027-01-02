import { describe, expect, it } from 'vitest'

import { asEquation, asExpression } from '@step-wise/cas'

import { gradeNumericExpression, gradeRatioEquation, gradeTriangleAnswers } from './grading.ts'

describe('geometry grading', () => {
	it('accepts a reciprocal ratio equation but rejects a zero side', () => {
		const expected = asEquation('x/2=3/4')
		expect(gradeRatioEquation(asEquation('2/x=4/3'), expected).correct).toBe(true)
		expect(gradeRatioEquation(asEquation('0=1'), expected).correct).toBe(false)
	})

	it('compares inverse trigonometric expressions in degrees numerically', () => {
		const expected = asExpression('asin(1/2)', undefined, { angleUnit: 'degrees' })
		expect(gradeNumericExpression(asExpression(30), expected).correct).toBe(true)
		expect(gradeNumericExpression(asExpression(31), expected).correct).toBe(false)
	})

	it('matches the two triangle solutions independently of their order', () => {
		const expected = [asExpression(30), asExpression(150)]
		const result = gradeTriangleAnswers({ solution: { numSolutions: 2 }, input: { numSolutions: 2, angle1: expected[1], angle2: expected[0] } }, 'angle', expected, true)
		expect(result.correct).toBe(true)
		expect(result.report.angle1.correct).toBe(true)
		expect(result.report.angle2.correct).toBe(true)
	})

	it('marks an entered solution correct even if another solution is missing', () => {
		const expected = [asExpression(30), asExpression(150)]
		const result = gradeTriangleAnswers({ solution: { numSolutions: 2 }, input: { numSolutions: 1, angle: expected[0] } }, 'angle', expected, true)
		expect(result.correct).toBe(false)
		expect(result.report.numSolutions.correct).toBe(false)
		expect(result.report.angle.correct).toBe(true)
	})

	it('matches each expected solution only once', () => {
		const expected = [asExpression(30), asExpression(150)]
		const result = gradeTriangleAnswers({ solution: { numSolutions: 2 }, input: { numSolutions: 2, angle1: expected[0], angle2: expected[0] } }, 'angle', expected, true)
		expect(result.correct).toBe(false)
		expect([result.report.angle1.correct, result.report.angle2.correct].filter(Boolean)).toHaveLength(1)
	})
})
