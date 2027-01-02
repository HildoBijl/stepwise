import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

import { gradeEnergyQuantity } from '../../grading.ts'

import { generateParameters, getSolution as getCycleParameters } from '../calculateClosedCycle/calculateClosedCycleSVSV.ts'
import { getSolution as getEnergyParameters } from '../createClosedCycleEnergyOverview/createClosedCycleEnergyOverviewSVSV.ts'

import { gradeCycleAnalysis } from './grading.ts'

// Metadata.
const metadata = {
	skill: 'analyseClosedCycle',
	...createStepExerciseMetadata(['calculateClosedCycle', 'createClosedCycleEnergyOverview', undefined, 'calculateWithEfficiency']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const cycleParameters = getCycleParameters(parameters)
	const energyParameters = getEnergyParameters(parameters)
	const { Q23, Wn } = energyParameters
	const Qin = Q23.setMinimumSignificantDigits(2)
	const eta = Wn.divide(Qin).setUnit('')
	return { ...parameters, ...energyParameters, ...cycleParameters, choice: 0, Qin, eta }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			V1: gradeCalculatedQuantity,
			T1: gradeCalculatedQuantity,
			p2: gradeCalculatedQuantity,
			V2: gradeCalculatedQuantity,
			T2: gradeCalculatedQuantity,
			p3: gradeCalculatedQuantity,
			V3: gradeCalculatedQuantity,
			T3: gradeCalculatedQuantity,
			p4: gradeCalculatedQuantity,
			V4: gradeCalculatedQuantity,
			T4: gradeCalculatedQuantity,
		})
		case 2: return gradeFields(data, {
			Q12: gradeCalculatedQuantity,
			W12: gradeCalculatedQuantity,
			Q23: gradeCalculatedQuantity,
			W23: gradeCalculatedQuantity,
			Q34: gradeCalculatedQuantity,
			W34: gradeCalculatedQuantity,
			Q41: gradeCalculatedQuantity,
			W41: gradeCalculatedQuantity,
		})
		case 3: return gradeFields(data, { choice: gradeMultipleChoice })
		case 4: return gradeFields(data, { eta: gradeEnergyQuantity })
		default: return gradeCycleAnalysis(data, () => gradeFields(data, { eta: gradeEnergyQuantity }))
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
