import { expect, it } from 'vitest'

import { readFieldGradeReport } from '../report/index.ts'

import { combineGrades, gradeFields, gradeUnorderedFields, gradeUnorderedValues } from './index.ts'

it('retains the verdict for every independent field', () => {
	const data = { input: { count: 7, name: 'Root' }, solution: { count: -7, name: 'root' } }
	const result = gradeFields(data, {
		count: (answer, expected) => answer === expected ? { correct: true } : { correct: false, note: { code: 'countMismatch' } },
		name: (answer, expected) => ({ correct: answer.toLowerCase() === expected }),
	})
	expect(result).toEqual({ correct: false, report: {
		count: { correct: false, note: { code: 'countMismatch' } },
		name: { correct: true },
	} })
	expect(readFieldGradeReport(result.report, 'count')).toEqual(result.report.count)
})

it('rejects duplicate report keys when combining results', () => {
	const grade = { report: { count: { correct: true } } } as const
	expect(() => combineGrades(grade, grade)).toThrow('Duplicate grading report key "count".')
})

it.each([
	[6, 2, true, true],
	[6, 8, true, false],
	[6, 6, true, false],
	[8, 2, false, true],
])('grades submitted roots %i and %i against 2 and 6', (first, second, firstCorrect, secondCorrect) => {
	const data = { input: { first, second }, solution: { first: 2, second: 6 } }
	expect(gradeUnorderedFields(data, ['first', 'second'], (answer, expected) => ({ correct: answer === expected }))).toEqual({
		correct: firstCorrect && secondCorrect,
		report: { first: { correct: firstCorrect }, second: { correct: secondCorrect } },
	})
})

it('reassigns an earlier match when a tolerance permits more than one pairing', () => {
	const data = { input: { first: 2, second: 1 }, solution: { first: 1, second: 3 } }
	const result = gradeUnorderedFields(data, ['first', 'second'], (answer, expected) => ({ correct: Math.abs(answer - expected) <= 1 }))
	expect(result.correct).toBe(true)
})

it('matches a variable number of submitted roots without counting duplicates', () => {
	const grade = (answer: number, expected: number) => ({ correct: answer === expected })
	expect(gradeUnorderedValues({ first: 6 }, [2, 6], grade)).toEqual({ correct: false, report: { first: { correct: true } } })
	expect(gradeUnorderedValues({ first: 6, second: 6, third: 2 }, [2, 6], grade)).toEqual({
		correct: false, report: { first: { correct: true }, second: { correct: false }, third: { correct: true } },
	})
	expect(gradeUnorderedValues({ first: 6 }, [], grade)).toEqual({ correct: false, report: { first: { correct: false } } })
})
