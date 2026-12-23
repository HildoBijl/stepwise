import { expect, it } from 'vitest'

import { asEquation, equationComparisons, expressionComparisons } from '@step-wise/cas'

import { expressionRequirements } from '../expression/index.ts'

import { gradeEquation, equationRequirements, equationDiagnostics, onEquationSide } from './index.ts'

it('accepts equivalent equations, including reordering and switching sides', () => {
	const expected = asEquation('x+1=2')
	expect(gradeEquation(asEquation('2x+2=4'), expected)).toEqual({ correct: true })
	expect(gradeEquation(expected.switchSides(), expected)).toEqual({ correct: true })
	expect(gradeEquation(expected.switchSides(), expected, { comparison: equationComparisons.areExactlyEqual })).toEqual({ correct: false, note: { code: 'sidesSwitched' } })
})

it('requires a changed equation independently of the equivalence comparison', () => {
	const original = asEquation('x+1=2')
	const options = { requirements: [equationRequirements.changedFrom(original)] }
	expect(gradeEquation(original, original.switchSides(), options)).toEqual({ correct: false, note: { code: 'originalEquation' } })
	expect(gradeEquation(original.switchSides(), original.switchSides(), options)).toEqual({ correct: true })
})

it('prioritizes unchanged-equation feedback only for incorrect answers', () => {
	const original = asEquation('x+(2+3)=7')
	const answer = asEquation('3+x+2=7')
	const expected = asEquation('x=2')
	const incorrect = { correct: false, note: { code: 'originalEquation' } }
	expect(gradeEquation(answer, expected, { original, comparison: equationComparisons.areEqualExceptOrder })).toEqual(incorrect)
	expect(gradeEquation(answer, expected, { original, requirements: [equationRequirements.noNumberSimplifications] })).toEqual(incorrect)
	expect(gradeEquation(answer, expected, { original })).toEqual({ correct: true })
	expect(gradeEquation(answer.switchSides(), expected, { original, comparison: equationComparisons.areEqualExceptOrder }).note?.code).not.toBe('originalEquation')
})

it('identifies an incorrect term on the side that still needs work', () => {
	expect(gradeEquation(asEquation('x+2=2'), asEquation('x+1=2'))).toEqual({ correct: false, note: { code: 'incorrectSumTerm', data: { index: 1, side: 'left' } } })
	expect(gradeEquation(asEquation('x=3'), asEquation('x=2'))).toEqual({ correct: false, note: { code: 'oneSideCorrect', data: { side: 'left', expectedSide: 'left' } } })
	expect(gradeEquation(asEquation('3=x'), asEquation('x=2'), { comparison: equationComparisons.areExactlyEqual })).toEqual({ correct: false, note: { code: 'oneSideSwitched', data: { side: 'right', expectedSide: 'left' } } })
})

it('reuses expression requirements on both sides or one designated side', () => {
	const expected = asEquation('2x+2=3')
	const answer = asEquation('2*(x+1)=3')
	expect(gradeEquation(answer, expected, { requirements: [equationRequirements.noUnexpandedBrackets] })).toEqual({ correct: false, note: { code: 'hasSumWithinProduct', data: { side: 'left' } } })
	expect(gradeEquation(answer, expected, { requirements: [onEquationSide(expressionRequirements.noUnexpandedBrackets, 'right')] })).toEqual({ correct: true })
	expect(gradeEquation(answer, expected, { noteChecks: [equationRequirements.noUnexpandedBrackets] })).toEqual({ correct: true, note: { code: 'hasSumWithinProduct', data: { side: 'left' } } })
})

it('supports CAS equality options and opt-in direct side diagnostics', () => {
	const expected = asEquation('x=2')
	expect(gradeEquation(asEquation('2=x'), expected, { comparison: { allowSideSwitch: false } })).toEqual({ correct: false, note: { code: 'sidesSwitched' } })
	expect(gradeEquation(asEquation('x+1=4'), expected, { diagnostics: [equationDiagnostics.structure] })).toEqual({ correct: false, note: { code: 'hasSum', data: { side: 'left' } } })
})

it('uses the actual side comparisons when diagnosing an unsuccessful structural equation comparison', () => {
	const result = gradeEquation(asEquation('2x=3'), asEquation('x=2'), {
		comparison: { compareLeft: expressionComparisons.areConstantMultiples, compareRight: expressionComparisons.areExactlyEqual, allowSideSwitch: false },
	})
	expect(result).toEqual({ correct: false, note: { code: 'oneSideCorrect', data: { side: 'left', expectedSide: 'left', incorrectSideEquivalent: false } } })
	const simplified = gradeEquation(asEquation('x=1+1'), asEquation('x=2'), { comparison: { allowSideSwitch: false } })
	expect(simplified).toEqual({ correct: false, note: { code: 'oneSideCorrect', data: { side: 'left', expectedSide: 'left', incorrectSideEquivalent: true } } })
})
