import { unavailableGrading } from '@step-wise/exercise-grading'
import { Quantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { generateParameters } from '../calculateWithSpecificQuantities/calculateWithSpecificQuantitiesBoiler.ts'

export default buildStepExercise({
	metadata: {
		skill: 'calculateWithEnthalpy',
		...createStepExerciseMetadata(['calculateWithSpecificQuantities', 'calculateSpecificHeatAndMechanicalWork', 'solveLinearEquation']),
		comparisons: { Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } } },
	},

	generateParameters: () => generateParameters(),
	getSolution({ parameters: { Q, m } }) {
		const Qs = Q.simplify()
		const q = Qs.divide(m).setUnit('kJ/kg')
		const c = new Quantity('4186 J/kg * degC')
		const dT = q.divide(c).simplify()
		const wt = new Quantity('0 kJ/kg')
		const dh = q.subtract(wt)
		return { Qs, q, c, dT, wt, dh }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('q')
			case 2: return unavailableGrading('wt')
			default: return unavailableGrading('dh')
		}
	},
})
