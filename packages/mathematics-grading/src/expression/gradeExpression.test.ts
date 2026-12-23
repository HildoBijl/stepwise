import { expect, it } from 'vitest'

import { asExpression, expressionComparisons } from '@step-wise/cas'

import { gradeExpression, expressionRequirements as requirements, expressionDiagnostics } from './index.ts'

it('accepts equivalent expressions and supports strict representation comparisons', () => {
	const answer = asExpression('y+x')
	const expected = asExpression('x+y')
	expect(gradeExpression(answer, expected)).toEqual({ correct: true })
	expect(gradeExpression(answer, expected, { comparison: expressionComparisons.areExactlyEqual })).toEqual({ correct: false, note: { code: 'equivalentExpression' } })
	expect(gradeExpression(answer, expected, { comparison: { allowOrderChanges: false } })).toEqual({ correct: false, note: { code: 'equivalentExpression' } })
})

it('gives precedence to an explicit prerequisite and makes simplification optional', () => {
	const expected = asExpression('2/3')
	expect(gradeExpression(asExpression('x'), expected, { prerequisites: [requirements.isFraction] })).toEqual({ correct: false, note: { code: 'noFraction' } })
	const answer = asExpression('4/6')
	expect(gradeExpression(answer, expected, { requirements: [requirements.simplifiedFractionNumbers] })).toEqual({ correct: false, note: { code: 'unsimplifiedFractionNumbers' } })
	expect(gradeExpression(answer, expected, { noteChecks: [requirements.simplifiedFractionNumbers] })).toEqual({ correct: true, note: { code: 'unsimplifiedFractionNumbers' } })
})

it('prioritizes unchanged-expression feedback only for incorrect answers', () => {
	const original = asExpression('x+(2+3)')
	const answer = asExpression('3+x+2')
	const expected = asExpression('x+5')
	const note = { correct: false, note: { code: 'originalExpression' } }
	expect(gradeExpression(answer, expected, { original, prerequisites: [requirements.isFraction] })).toEqual(note)
	expect(gradeExpression(answer, expected, { original, comparison: expressionComparisons.areEqualExceptOrder })).toEqual(note)
	expect(gradeExpression(answer, expected, { original, requirements: [requirements.noNumberSimplifications] })).toEqual(note)
	expect(gradeExpression(answer, expected, { original })).toEqual({ correct: true })
	expect(gradeExpression(answer, expected, { original, noteChecks: [requirements.noNumberSimplifications] })).toEqual({ correct: true, note: { code: 'hasNumberSimplifications' } })
	expect(gradeExpression(asExpression('x+4'), expected, { original })).toEqual({ correct: false, note: { code: 'incorrectSumTerm', data: { index: 1 } } })
})

it.each([
	['2x^2+4x+5', '2x^2+3x+5', { code: 'incorrectSumTerm', data: { index: 1 } }],
	['x+x', 'x+y', { code: 'incorrectSumTerm', data: { index: 1 } }],
	['x+y+z', 'x+y', { code: 'wrongNumberOfSumTerms', data: { actual: 3, expected: 2 } }],
	['x*x', 'x*y', { code: 'incorrectProductFactor', data: { index: 1 } }],
	['y/x', 'x/y', { code: 'invertedFraction' }],
	['z/y', 'x/y', { code: 'incorrectNumerator' }],
	['x/z', 'x/y', { code: 'incorrectDenominator' }],
	['2x/y', 'x/y', { code: 'incorrectNumerator' }],
	['2x/(3y)', 'x/y', { code: 'constantMultiple' }],
	['2/4', '2/3', { code: 'incorrectDenominator' }],
	['-x', 'x', { code: 'wrongSign' }],
] as const)('diagnoses %s against %s', (answer, expected, note) => {
	expect(gradeExpression(asExpression(answer), asExpression(expected))).toEqual({ correct: false, note })
})

it('reports a structurally unsimplified term in an equivalent but strictly mismatched sum', () => {
	const answer = asExpression('2*x+2+3')
	const expected = asExpression('2*x+5')
	expect(gradeExpression(answer, expected, { comparison: expressionComparisons.areEqualExceptOrder })).toEqual({ correct: false, note: { code: 'equivalentExpression' } })
	expect(gradeExpression(asExpression('x*x+y'), asExpression('x^2+y'), { comparison: expressionComparisons.areEqualExceptOrder })).toEqual({ correct: false, note: { code: 'unsimplifiedSumTerm', data: { index: 0 } } })
})

it('can disable or customize structural diagnostics', () => {
	const answer = asExpression('x+2')
	const expected = asExpression('x+1')
	expect(gradeExpression(answer, expected, { diagnostics: false })).toEqual({ correct: false })
	expect(gradeExpression(answer, expected, { diagnostics: [expressionDiagnostics.sum] })).toEqual({ correct: false, note: { code: 'incorrectSumTerm', data: { index: 1 } } })
	expect(gradeExpression(answer, expected, { diagnostics: [() => ({ code: 'customIssue', data: { amount: 1 } })] })).toEqual({ correct: false, note: { code: 'customIssue', data: { amount: 1 } } })
})
