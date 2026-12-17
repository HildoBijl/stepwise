import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { generateParameters, getSolution as getSolutionPrevious } from '../calculateEntropyChange/calculateEntropyChangeIsotherm.ts'

export default buildStepExercise({
	metadata: {
		skill: 'calculateMissedWork',
		...createStepExerciseMetadata(['calculateEntropyChange', 'solveLinearEquation']),
		comparisons: { Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } } },
	},

	generateParameters: () => generateParameters(),
	getSolution({ parameters }) {
		const solution = getSolutionPrevious(parameters)
		const Wm = solution.dS.multiply(solution.Tc).setUnit('J')
		return { ...solution, Wm }
	},

	checkInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('dS')
			default: return unavailableGrading('Wm')
		}
	},
})
