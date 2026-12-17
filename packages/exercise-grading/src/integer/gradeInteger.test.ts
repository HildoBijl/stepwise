import { expect, it } from 'vitest'

import { gradeInteger } from './gradeInteger.ts'

it.each([
	[7, -7, 'missingMinusSign'],
	[-7, 7, 'unnecessaryMinusSign'],
	[4, 3, 'tooHigh'],
	[2, 3, 'tooLow'],
	[-2, -3, 'negativeTooHigh'],
	[-4, -3, 'negativeTooLow'],
])('grades %i against %i and records %s', (input, expected, code) => {
	expect(gradeInteger(input, expected)).toEqual({ correct: false, issue: { code } })
})

it('accepts an exact match and applies explicit tolerances before diagnosing mistakes', () => {
	expect(gradeInteger(1, -1, { absoluteTolerance: 2 })).toEqual({ correct: true })
	expect(gradeInteger(1, 1)).toEqual({ correct: true })
})
