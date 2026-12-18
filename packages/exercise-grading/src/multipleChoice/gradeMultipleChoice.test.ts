import { expect, it } from 'vitest'

import { isGradingReport, readFieldGradeReport } from '@step-wise/input-exercises'

import { gradeMultipleChoice } from './gradeMultipleChoice.ts'

it('grades single selections without revealing an unselected answer', () => {
	expect(gradeMultipleChoice(0, 0)).toEqual({ correct: true, subfields: { 0: { correct: true } } })
	expect(gradeMultipleChoice(1, 0)).toEqual({ correct: false, subfields: { 1: { correct: false } } })
})

it('grades each selected option and records missing required options', () => {
	const field = gradeMultipleChoice([1, 2], [0, 1])
	expect(field).toEqual({ correct: false, issue: { code: 'missingOptions' }, subfields: { 1: { correct: true }, 2: { correct: false } } })
	expect(gradeMultipleChoice([1], [0, 1])).toEqual({ correct: false, issue: { code: 'missingOptions' }, subfields: { 1: { correct: true } } })
	expect(gradeMultipleChoice([2, 0, 1], [0, 1])).toEqual({ correct: false, subfields: { 0: { correct: true }, 1: { correct: true }, 2: { correct: false } } })
	expect(gradeMultipleChoice([1, 0], [0, 1])).toEqual({ correct: true, subfields: { 0: { correct: true }, 1: { correct: true } } })
	expect(isGradingReport({ ans: field })).toBe(true)
	expect(readFieldGradeReport({ ans: field }, 'ans')).toEqual(field)
	expect(isGradingReport({ ans: { correct: false, subfields: { 0: false } } })).toBe(false)
})

it('handles empty permitted selections', () => {
	expect(gradeMultipleChoice([], [])).toEqual({ correct: true, subfields: {} })
	expect(gradeMultipleChoice([], 0)).toEqual({ correct: false, issue: { code: 'missingOptions' }, subfields: {} })
	expect(gradeMultipleChoice([0], [])).toEqual({ correct: false, subfields: { 0: { correct: false } } })
})
