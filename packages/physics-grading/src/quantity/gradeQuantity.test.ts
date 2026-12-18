import { describe, expect, it } from 'vitest'

import { Quantity } from '@step-wise/physics-core'

import { gradeQuantity } from './gradeQuantity.ts'

describe('gradeQuantity', () => {
	it('accepts equivalent converted quantities and checks the converted value', () => {
		const expected = new Quantity('1.00 m')
		expect(gradeQuantity(new Quantity('100 cm'), expected)).toEqual({ correct: true })
		expect(gradeQuantity(new Quantity('50 cm'), expected)).toEqual({ correct: false, issue: { code: 'tooLow' } })
	})

	it('prioritizes the unit and respects explicit unit size requirements', () => {
		const expected = new Quantity('1.00 m')
		expect(gradeQuantity(new Quantity('2 s'), expected)).toEqual({ correct: false, issue: { code: 'wrongDimension' } })
		expect(gradeQuantity(new Quantity('100 cm'), expected, { unit: { checkSize: true } })).toEqual({ correct: false, issue: { code: 'wrongUnitSize' } })
	})

	it('uses converted signs for temperature comparisons', () => {
		expect(gradeQuantity(new Quantity('-10.0 degC'), new Quantity('300.0 K'))).toEqual({ correct: false, issue: { code: 'tooLow' } })
	})

	it('reports the accuracy advisory after converting units', () => {
		expect(gradeQuantity(new Quantity('102 cm'), new Quantity('1.00 m'), { value: { absoluteTolerance: 0.03 } })).toEqual({ correct: true, advisory: { code: 'accuracyWarning' } })
	})

	it('honors the minimum tolerance after converting units without a spurious advisory', () => {
		expect(gradeQuantity(new Quantity('1004 m'), new Quantity('1.00 km'))).toEqual({ correct: true })
	})

	it('recognizes a near miss after converting units even with incorrect significant digits', () => {
		expect(gradeQuantity(new Quantity('1.2 * 10^2 cm'), new Quantity('1.21 m'), { value: { significantDigitTolerance: 0 } })).toEqual({ correct: false, issue: { code: 'nearby' } })
	})
})
