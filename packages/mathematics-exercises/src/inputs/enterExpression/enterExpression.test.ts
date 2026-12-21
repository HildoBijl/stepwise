import { expect, it } from 'vitest'

import { asExpression, expressionToInputValue, serializeExpression } from '@step-wise/cas'

import exercise from './enterExpression.ts'

it.each([
	'(3-x)/(y+2)',
	'3x_1^2+5y_2^3',
	'3hat(x)_1+4dot(y)^2',
	'(-2-x)^(y/3)',
	'sin(2*asin(x/y))',
	'root[x](3+y)',
	'log[x](3y)',
])('accepts the solution input for %s', async source => {
	const expression = asExpression(source).combine()
	const result = await exercise.processSoloAction({
		parameters: { expression: serializeExpression(expression) },
		context: undefined,
		state: {},
		action: { type: 'input', input: { ans: expressionToInputValue(expression) } },
	})
	expect(result).toMatchObject({ state: { solved: true }, report: { ans: { correct: true } } })
})

it('provides structural and equivalence feedback when the copied expression differs', async () => {
	const parameters = { expression: serializeExpression(asExpression('x^2+y')) }
	const submit = (answer: string) => exercise.processSoloAction({ parameters, context: undefined, state: {}, action: { type: 'input', input: { ans: expressionToInputValue(asExpression(answer)) } } })
	await expect(submit('x^2+2y')).resolves.toMatchObject({ report: { ans: { correct: false, note: { code: 'incorrectSumTerm', data: { index: 1 } } } } })
	await expect(submit('y+x^2')).resolves.toMatchObject({ report: { ans: { correct: false, note: { code: 'equivalentExpression' } } } })
	await expect(submit('x^2+y')).resolves.toMatchObject({ state: { solved: true } })
})
