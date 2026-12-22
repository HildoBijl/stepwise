import { describe, expect, it } from 'vitest'

import { Quantity } from '@step-wise/physics-core'

import { gradeQuantity } from './gradeQuantity.ts'

describe('gradeQuantity', () => {
	it('accepts equivalent converted quantities and checks the converted value', () => {
		const expected = new Quantity('1.00 m')
		expect(gradeQuantity(new Quantity('100 cm'), expected)).toEqual({ correct: true })
		expect(gradeQuantity(new Quantity('50 cm'), expected)).toEqual({ correct: false, note: { code: 'tooLow' } })
	})

	it('prioritizes the unit and respects explicit unit size requirements', () => {
		const expected = new Quantity('1.00 m')
		expect(gradeQuantity(new Quantity('2 s'), expected)).toEqual({ correct: false, note: { code: 'wrongDimension' } })
		expect(gradeQuantity(new Quantity('100 cm'), expected, { unit: { checkSize: true } })).toEqual({ correct: false, note: { code: 'wrongUnitSize' } })
	})

	it.each([
		['200 g', '0.200 kg'],
		['2 bar', '2 * 10^5 Pa'],
		['20 degC', '293 K'],
		['2 l', '0.002 m^3'],
	])('prioritizes the standard-unit prerequisite for %s', (answer, expected) => {
		const reference = new Quantity(expected)
		expect(gradeQuantity(new Quantity(answer), reference, { requireStandardUnits: true })).toEqual({ correct: false, note: { code: 'nonStandardUnit' } })
		expect(gradeQuantity(reference, reference, { requireStandardUnits: true })).toEqual({ correct: true })
	})

	it('uses converted signs for temperature comparisons', () => {
		expect(gradeQuantity(new Quantity('-10.0 degC'), new Quantity('300.0 K'))).toEqual({ correct: false, note: { code: 'tooLow' } })
	})

	it('reports the accuracy advisory after converting units', () => {
		expect(gradeQuantity(new Quantity('102 cm'), new Quantity('1.00 m'), { value: { absoluteTolerance: 0.03 } })).toEqual({ correct: true, note: { code: 'accuracyWarning' } })
	})

	it('honors the minimum tolerance after converting units without a spurious advisory', () => {
		expect(gradeQuantity(new Quantity('1004 m'), new Quantity('1.00 km'))).toEqual({ correct: true })
	})

	it('uses the converted tolerance for percentage verdicts and advisories', () => {
		const expected = new Quantity('40%').setDecimals(0)
		const grade = (answer: string) => gradeQuantity(new Quantity(answer), expected, { value: { absoluteTolerance: 0.04 } })
		expect(grade('41%')).toEqual({ correct: true })
		expect(grade('36%')).toEqual({ correct: true, note: { code: 'accuracyWarning' } })
		expect(grade('44%')).toEqual({ correct: true, note: { code: 'accuracyWarning' } })
		expect(grade('45%')).toEqual({ correct: false, note: { code: 'nearby' } })
		expect(grade('80%')).toEqual({ correct: false, note: { code: 'tooHigh' } })
	})

	it('recognizes a near miss after converting units even with incorrect significant digits', () => {
		expect(gradeQuantity(new Quantity('1.2 * 10^2 cm'), new Quantity('1.21 m'), { value: { significantDigitTolerance: 0 } })).toEqual({ correct: false, note: { code: 'nearby' } })
	})
})
