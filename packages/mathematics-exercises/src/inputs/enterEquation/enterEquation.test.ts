import { expect, it } from 'vitest'

import { asEquation, equationToInputValue, serializeEquation } from '@step-wise/cas'

import exercise from './enterEquation.ts'

const parameters = { equation: serializeEquation(asEquation('x+1=2')) }
const submit = (answer: string) => exercise.processSoloAction({ parameters, context: undefined, state: {}, action: { type: 'input', input: { ans: equationToInputValue(asEquation(answer)) } } })

it.each(['2=x+1', '2x+2=4', '1+x=2', 'x=1'])('accepts the equivalent rewriting %s', async answer => {
	await expect(submit(answer)).resolves.toMatchObject({ state: { solved: true }, report: { ans: { correct: true } } })
})

it('rejects the unchanged equation and equations that are not equivalent', async () => {
	await expect(submit('x+1=2')).resolves.toMatchObject({ report: { ans: { correct: false, note: { code: 'originalEquation' } } } })
	await expect(submit('x+1=3')).resolves.toMatchObject({ report: { ans: { correct: false, note: { code: 'nonEquivalentEquation' } } } })
})
