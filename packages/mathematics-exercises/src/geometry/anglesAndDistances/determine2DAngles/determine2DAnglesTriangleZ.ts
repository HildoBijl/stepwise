import { randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { asExpression, expressionComparisons } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

const variableSet = ['α', 'β', 'γ']
const usedVariables = ['alpha', 'beta', 'gamma']
const constants = ['a', 'b', 'c']

export default buildStepExercise({
	metadata: {
		skill: 'determine2DAngles',
		...createStepExerciseMetadata([undefined, undefined, undefined]),
		comparisons: { Expression: expressionComparisons.haveEqualNumericValue },
	},

	generateParameters() {
		const limit = 30
		const alpha = randomInteger(limit / 5, 80 / 5) * 5 // This is the angle in the Z.
		const a = randomInteger(limit / 5, (180 - limit - alpha) / 5) * 5
		const variables = selectRandomVariables(variableSet, usedVariables)
		return {
			alpha: variables.alpha,
			beta: variables.beta,
			gamma: variables.gamma,
			a,
			b: 180 - alpha - a,
			c: randomInteger(limit / 5, (180 - limit - alpha) / 5) * 5,
			rotation: randomNumber(0, 2 * Math.PI),
			reflection: randomBoolean(),
		}
	},

	getSolution({ parameters }) {
		const variables = selectExpressionParameters(parameters, usedVariables, constants)
		const { a, b, c } = parameters
		const alpha = asExpression(180 - a - b)
		const beta = asExpression(alpha)
		const gamma = asExpression(180 - c - beta.toNumber())
		return { ...parameters, variables, alpha, beta, gamma }
	},

	checkInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('alpha')
			case 2: return unavailableGrading('beta')
			default: return unavailableGrading('gamma')
		}
	},
})
