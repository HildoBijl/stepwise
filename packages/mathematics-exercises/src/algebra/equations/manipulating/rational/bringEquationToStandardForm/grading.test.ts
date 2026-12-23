import { expect, it } from 'vitest'

import { asEquation, asExpression } from '@step-wise/cas'

import { gradeInput } from './grading.ts'

const moved = asEquation('2x^2+3x-1=0')
const solution = {
	equation: asEquation('2x+3=1/x'),
	variables: { x: asExpression('x') },
	multiplied: moved,
	expanded: moved,
	moved,
	ans: asEquation('x^2+(3x)/2-1/2=0'),
	normalize: true,
}

it.each([
	['x^2+(3x)/2-1/2=0', true],
	['x^2+(3/2)x-1/2=0', true],
	['x^2+x*(3/2)-1/2=0', true],
	['x^2+(x*3)/2-1/2=0', true],
	['x^2+3(x/2)-1/2=0', true],
	['x^2+(6/4)x-1/2=0', false],
	['(3/2)x+x^2-1/2=0', false],
	['0=x^2+(3/2)x-1/2', false],
	['2x^2+3x-1=0', false],
] as const)('grades the standard form %s', (answer, correct) => {
	expect(gradeInput({ input: { ans: asEquation(answer) }, solution }, 4).correct).toBe(correct)
})

it('allows signed and unit fractional coefficients', () => {
	const expected = asEquation('x^3-x^2/2-(3x)/2+1=0')
	const answer = asEquation('x^3-(1/2)x^2+(-3/2)x+1=0')
	expect(gradeInput({ input: { ans: answer }, solution: { ...solution, ans: expected } }, 4).correct).toBe(true)
})

it('allows integer coefficients after variable factors', () => {
	const expected = asEquation('x^2+9x-1=0')
	const answer = asEquation('x^2+x*9-1=0')
	expect(gradeInput({ input: { ans: answer }, solution: { ...solution, ans: expected } }, 4).correct).toBe(true)
	expect(gradeInput({ input: { ans: asEquation('x*9+x^2-1=0') }, solution: { ...solution, ans: expected } }, 4).correct).toBe(false)
})
