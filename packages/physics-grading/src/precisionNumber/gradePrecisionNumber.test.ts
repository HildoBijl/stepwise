import { describe, expect, it } from 'vitest'

import { PrecisionNumber } from '@step-wise/physics-core'

import { gradePrecisionNumber } from './gradePrecisionNumber.ts'

describe('gradePrecisionNumber', () => {
	it.each([
		['-12.0', '12.0', 'wrongSign'],
		['0', '-12.0', 'notZeroNegative'],
		['0', '12.0', 'notZeroPositive'],
		['18', '12.0', 'tooHigh'],
		['6', '12.0', 'tooLow'],
		['-6', '-12.0', 'negativeTooHigh'],
		['-18', '-12.0', 'negativeTooLow'],
		['12.00', '12.0', 'tooManySignificantDigits'],
		['12', '12.0', 'tooFewSignificantDigits'],
		['0.12 * 10^2', '1.2 * 10^1', 'tooLargePower'],
		['12', '1.2 * 10^1', 'tooSmallPower'],
	])('diagnoses %s against %s', (answer, expected, code) => {
		expect(gradePrecisionNumber(new PrecisionNumber(answer), new PrecisionNumber(expected), { significantDigitTolerance: 0, checkPower: true })).toEqual({ correct: false, note: { code } })
	})

	it('distinguishes a margin advisory from a near miss', () => {
		const expected = new PrecisionNumber('10.00')
		const options = { absoluteTolerance: 0.3 }
		expect(gradePrecisionNumber(new PrecisionNumber('10.02'), expected, options)).toEqual({ correct: true })
		expect(gradePrecisionNumber(new PrecisionNumber('10.2'), expected, options)).toEqual({ correct: true, note: { code: 'accuracyWarning' } })
		expect(gradePrecisionNumber(new PrecisionNumber('10.5'), expected, options)).toEqual({ correct: false, note: { code: 'nearby' } })
	})

	it('honors the minimum tolerance without a spurious advisory', () => {
		expect(gradePrecisionNumber(new PrecisionNumber('10.04'), new PrecisionNumber('10.0'))).toEqual({ correct: true })
		expect(gradePrecisionNumber(new PrecisionNumber('0.13'), new PrecisionNumber({ number: 0.125, significantDigits: 2 }))).toEqual({ correct: true })
	})

	it('uses the relative tolerance to determine whether an accuracy advisory is needed', () => {
		const expected = new PrecisionNumber('100.0')
		const options = { relativeTolerance: 0.03 }
		expect(gradePrecisionNumber(new PrecisionNumber('101.0'), expected, options)).toEqual({ correct: true })
		expect(gradePrecisionNumber(new PrecisionNumber('102.0'), expected, options)).toEqual({ correct: true, note: { code: 'accuracyWarning' } })
	})

	it.each(['1.22 * 10^3', '1.20 * 10^3', '1.2 * 10^3', '12.0 * 10^2'])('recognizes %s as nearby regardless of significant digits or exponent', answer => {
		expect(gradePrecisionNumber(new PrecisionNumber(answer), new PrecisionNumber('1.21 * 10^3'), { significantDigitTolerance: 0, checkPower: true })).toEqual({ correct: false, note: { code: 'nearby' } })
	})

	it('reports the failed formatting requirement when the value is within the allowed margin', () => {
		expect(gradePrecisionNumber(new PrecisionNumber('-0.1'), new PrecisionNumber('0.10'), { absoluteTolerance: 0.3, significantDigitTolerance: 0 })).toEqual({ correct: false, note: { code: 'tooFewSignificantDigits' } })
	})
})
