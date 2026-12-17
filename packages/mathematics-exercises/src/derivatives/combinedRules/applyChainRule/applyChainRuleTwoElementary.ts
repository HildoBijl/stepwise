import { sample, randomInteger } from '@step-wise/js-utils'
import { expressionComparisons } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions } from '../../tools/index.ts'

const variableSet = ['x', 'y', 't']

export default buildStepExercise({
	metadata: {
		skill: 'applyChainRule',
		...createStepExerciseMetadata([['lookUpElementaryDerivative', 'lookUpElementaryDerivative'], undefined]),
		weight: 2,
		comparisons: { Expression: expressionComparisons.areEquivalent },
	},

	generateParameters() {
		const x = sample(variableSet)
		const [fRaw, g] = getRandomElementaryFunctions(2, false, false, false, false).map(func => func.substitute('x', x))
		const c = randomInteger(-12, 12, { exclude: [0] })
		const f = fRaw.multiplyLeft(c).cancel()
		return { f, g }
	},

	getSolution({ parameters }) {
		const { f, g } = parameters
		const x = f.collectVariables()[0]
		const h = f.substitute(x, g).removeTrivial()
		const fDerivative = f.differentiate().combine()
		const gDerivative = g.differentiate().combine()
		const derivativeRaw = fDerivative.substitute(x, g).multiply(gDerivative).flatten()
		const derivative = derivativeRaw.normalize([], ['cancelPolynomialFactors', 'expandPowersOfSums']).format()
		return { ...parameters, x, h, fDerivative, gDerivative, derivativeRaw, derivative }
	},

	gradeInput(data, step, substep) {
		switch (step) {
			case 1:
				switch (substep) {
					case 1: return unavailableGrading('fDerivative')
					case 2: return unavailableGrading('gDerivative')
				}
			default: return unavailableGrading('derivative')
		}
	},
})
