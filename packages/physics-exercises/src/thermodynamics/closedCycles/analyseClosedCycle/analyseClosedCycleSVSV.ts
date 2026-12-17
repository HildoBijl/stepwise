import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { generateParameters, getSolution as getCycleParameters } from '../calculateClosedCycle/calculateClosedCycleSVSV.ts'
import { getSolution as getEnergyParameters } from '../createClosedCycleEnergyOverview/createClosedCycleEnergyOverviewSVSV.ts'

export default buildStepExercise({
	metadata: {
		skill: 'analyseClosedCycle',
		...createStepExerciseMetadata(['calculateClosedCycle', 'createClosedCycleEnergyOverview', undefined, 'calculateWithEfficiency']),
		comparisons: {
			Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } },
			eta: { value: { relativeTolerance: 0.02, significantDigitTolerance: 1 } },
		},
	},

	generateParameters: () => generateParameters(),
	getSolution({ parameters }) {
		const cycleParameters = getCycleParameters(parameters)
		const energyParameters = getEnergyParameters(parameters)
		const { Q23, Wn } = energyParameters
		const Qin = Q23.setMinimumSignificantDigits(2)
		const eta = Wn.divide(Qin).setUnit('')
		return { ...energyParameters, ...cycleParameters, choice: 0, Qin, eta }
	},

	checkInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading(['p1', 'V1', 'T1', 'p2', 'V2', 'T2', 'p3', 'V3', 'T3', 'p4', 'V4', 'T4'])
			case 2: return unavailableGrading(['Q12', 'W12', 'Q23', 'W23', 'Q34', 'W34', 'Q41', 'W41'])
			case 3: return unavailableGrading('choice')
			default: return unavailableGrading(['choice', 'eta'])
		}
	},
})
