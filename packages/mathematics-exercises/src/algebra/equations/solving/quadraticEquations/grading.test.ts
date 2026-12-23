import { expect, it } from 'vitest'

import { asExpression } from '@step-wise/cas'

import { gradeCountAndRoots, gradeRadicalRoot } from './grading.ts'

const positiveRoot = asExpression('2(sqrt(347)-2)/7')
const negativeRoot = asExpression('-2(sqrt(347)+2)/7')

it.each([
	'(2sqrt(347)-4)/7',
	'2(sqrt(347)-2)/7',
	'-(4-2sqrt(347))/7',
	'(2sqrt(347))/7-4/7',
])('accepts the simplified positive root %s', answer => {
	expect(gradeRadicalRoot(asExpression(answer), positiveRoot).correct).toBe(true)
})

it.each([
	'(4sqrt(347)-8)/14',
	'(sqrt(1388)-4)/7',
	'(2sqrt(347)-2*2)/7',
	'(2sqrt(347)+4)/7',
])('rejects the unsimplified or incorrect root %s', answer => {
	expect(gradeRadicalRoot(asExpression(answer), positiveRoot).correct).toBe(false)
})

it('matches expanded and factored roots in either order', () => {
	const result = gradeCountAndRoots({
		input: { numSolutions: 2, ans1: asExpression('(-4-2sqrt(347))/7'), ans2: asExpression('(2sqrt(347)-4)/7') },
		solution: { numSolutions: 2, solutions: [positiveRoot, negativeRoot] },
	}, gradeRadicalRoot)
	expect(result.correct).toBe(true)
})

it('allows a common radical factor to be distributed and simplified', () => {
	const expected = asExpression('sqrt(5)(9-sqrt(5))/10')
	expect(gradeRadicalRoot(asExpression('(9sqrt(5)-5)/10'), expected).correct).toBe(true)
	expect(gradeRadicalRoot(asExpression('(9sqrt(5)-sqrt(5)sqrt(5))/10'), expected).correct).toBe(false)
})
