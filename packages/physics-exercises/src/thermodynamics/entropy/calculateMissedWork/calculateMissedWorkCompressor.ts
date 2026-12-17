import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { generateParameters, getSolution as getSolutionPrevious } from '../calculateEntropyChange/calculateEntropyChangeWithProperties.ts'

export default buildStepExercise({
	metadata: {
		skill: 'calculateMissedWork',
		...createStepExerciseMetadata(['poissonsLaw', 'calculateEntropyChange', 'calculateSpecificHeatAndMechanicalWork', 'calculateEntropyChange', undefined, 'solveLinearEquation']),
		comparisons: { Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } } },
	},

	generateParameters: () => generateParameters(),
	getSolution({ parameters }) {
		const solution = getSolutionPrevious(parameters)
		const { T1, T2, c } = solution
		const dsIn = solution.ds.setDecimals(0)
		const q = c.multiply(T2.subtract(T1)).multiply(-1).setUnit('J/kg')
		const dsOut = q.divide(T1).setUnit('J/kg * K').setDecimals(0)
		const ds = dsIn.add(dsOut)
		const wm = T1.multiply(ds).setUnit('J/kg')
		return { ...solution, q, dsIn, dsOut, ds, wm }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('T2')
			case 2: return unavailableGrading('dsIn')
			case 3: return unavailableGrading('q')
			case 4: return unavailableGrading('dsOut')
			case 5: return unavailableGrading('ds')
			default: return unavailableGrading('wm')
		}
	},
})
