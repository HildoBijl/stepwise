import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { generateParameters, getSolution as getCycleParameters } from '../calculateClosedCycle/calculateClosedCycleTsV.ts'
import { getSolution as getEnergyParameters } from '../createClosedCycleEnergyOverview/createClosedCycleEnergyOverviewTsV.ts'

export default buildStepExercise({
	metadata: {
		skill: 'analyseClosedCycle',
		...createStepExerciseMetadata(['calculateClosedCycle', 'createClosedCycleEnergyOverview', undefined, 'calculateWithCOP']),
		comparisons: {
			Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } },
			eta: { value: { relativeTolerance: 0.02, significantDigitTolerance: 1 } },
		},
	},

	generateParameters: () => generateParameters(),
	getSolution({ parameters }) {
		const cycleParameters = getCycleParameters(parameters)
		const energyParameters = getEnergyParameters(parameters)
		const { Q12, Q31, Wn } = energyParameters
		const Qin = Q31
		const Qout = Q12.abs()
		const epsilon = Qin.divide(Wn.abs()).setUnit('').setMinimumSignificantDigits(2)
		const COP = epsilon.add(1)
		return { ...energyParameters, ...cycleParameters, choice: 1, Qin, Qout, epsilon, COP }
	},

	checkInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading(['p1', 'V1', 'T1', 'p2', 'V2', 'T2', 'p3', 'V3', 'T3'])
			case 2: return unavailableGrading(['Q12', 'W12', 'Q23', 'W23', 'Q31', 'W31'])
			case 3: return unavailableGrading('choice')
			default: return unavailableGrading(['choice', 'epsilon', 'COP'])
		}
	},
})
