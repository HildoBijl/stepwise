import { describe, expect, it } from 'vitest'

import { Unit } from '@step-wise/physics-core'

import { gradeUnit } from './gradeUnit.ts'

describe('gradeUnit', () => {
	it('accepts equivalent units by default', () => {
		expect(gradeUnit(new Unit('kg * m / s^2'), new Unit('N'))).toEqual({ correct: true })
	})

	it.each([
		['s', 'm', 'wrongDimension'],
		['cm', 'm', 'wrongUnitSize'],
		['m * kg / s^2', 'kg * m / s^2', 'reorderedUnit'],
		['kg * m / s^2', 'N', 'equivalentUnit'],
		['m * m', 'm^2', 'equivalentUnit'],
	])('diagnoses %s against %s in strict representation mode', (answer, expected, code) => {
		expect(gradeUnit(new Unit(answer), new Unit(expected), { target: 'unchanged', sort: false, combine: false })).toEqual({ correct: false, issue: { code } })
	})
})
