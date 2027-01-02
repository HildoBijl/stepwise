import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

import { gradeEnergyQuantity } from '../../grading.ts'

import { generateParameters as generateParametersRaw, getSolution as getCycleParameters } from '../calculateOpenCycle/calculateOpenCyclespsp.ts'
import { getSolution as getEnergyParameters } from '../createOpenCycleEnergyOverview/createOpenCycleEnergyOverviewspsp.ts'

// Metadata.
const metadata = {
	skill: 'analyseOpenCycle',
	...createStepExerciseMetadata(['calculateOpenCycle', 'createOpenCycleEnergyOverview', ['calculateWithEfficiency', 'massFlowTrick']]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const Po = getRandomQuantity({ min: 10, max: 30, decimals: 0, unit: 'MW' })
	return { ...generateParametersRaw(), Po }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const cycleParameters = getCycleParameters(parameters)
	const energyParameters = getEnergyParameters(parameters)
	const { q23, wn } = energyParameters
	const P = parameters.Po.simplify()
	const qin = q23
	const eta = wn.divide(qin).setUnit('').setMinimumSignificantDigits(2)
	const mdot = P.divide(wn).setUnit('kg/s')
	return { ...parameters, ...energyParameters, ...cycleParameters, P, qin, eta, mdot }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			v1: gradeCalculatedQuantity,
			T1: gradeCalculatedQuantity,
			p2: gradeCalculatedQuantity,
			v2: gradeCalculatedQuantity,
			T2: gradeCalculatedQuantity,
			p3: gradeCalculatedQuantity,
			v3: gradeCalculatedQuantity,
			T3: gradeCalculatedQuantity,
			p4: gradeCalculatedQuantity,
			v4: gradeCalculatedQuantity,
			T4: gradeCalculatedQuantity,
		})
		case 2: return gradeFields(data, {
			q12: gradeCalculatedQuantity,
			wt12: gradeCalculatedQuantity,
			q23: gradeCalculatedQuantity,
			wt23: gradeCalculatedQuantity,
			q34: gradeCalculatedQuantity,
			wt34: gradeCalculatedQuantity,
			q41: gradeCalculatedQuantity,
			wt41: gradeCalculatedQuantity,
		})
		case 3:
			switch (substep) {
				case 1: return gradeFields(data, { eta: gradeEnergyQuantity })
				case 2: return gradeFields(data, { mdot: gradeCalculatedQuantity })
			}
		default: return gradeFields(data, { eta: gradeEnergyQuantity, mdot: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
