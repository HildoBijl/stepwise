import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

import { generateParameters, getSolution as getCycleParameters } from '../calculateClosedCycle/calculateClosedCycleSTST.ts'
import { getSolution as getEnergyParameters } from '../createClosedCycleEnergyOverview/createClosedCycleEnergyOverviewSTST.ts'

import { gradeCycleAnalysis } from './grading.ts'

// Metadata.
const metadata = {
	skill: 'analyseClosedCycle',
	...createStepExerciseMetadata(['calculateClosedCycle', 'createClosedCycleEnergyOverview', undefined, 'calculateWithCOP']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const cycleParameters = getCycleParameters(parameters)
	const energyParameters = getEnergyParameters(parameters)
	const { Q23, Q41, Wn } = energyParameters
	const Qin = Q41
	const Qout = Q23.abs()
	const epsilon = Qin.divide(Wn.abs()).setUnit('').setMinimumSignificantDigits(2)
	const COP = epsilon.add(1)
	return { ...parameters, ...energyParameters, ...cycleParameters, choice: 1, Qin, Qout, epsilon, COP }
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
		case 4: return gradeFields(data, { epsilon: gradeCalculatedQuantity, COP: gradeCalculatedQuantity })
		default: return gradeCycleAnalysis(data, () => gradeFields(data, { epsilon: gradeCalculatedQuantity, COP: gradeCalculatedQuantity }))
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
