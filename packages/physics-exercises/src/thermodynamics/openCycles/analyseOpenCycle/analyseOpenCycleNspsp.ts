import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

import { gradeEnergyQuantity } from '../../grading.ts'

import { generateParameters as generateParametersRaw, getSolution as getCycleParameters } from '../calculateOpenCycle/calculateOpenCycleNspsp.ts'
import { getSolution as getEnergyParameters } from '../createOpenCycleEnergyOverview/createOpenCycleEnergyOverviewNspsp.ts'

// Metadata.
const metadata = {
	skill: 'analyseOpenCycle',
	...createStepExerciseMetadata(['calculateOpenCycle', 'createOpenCycleEnergyOverview', ['calculateWithCOP', 'massFlowTrick']]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const mdoto = getRandomQuantity({ min: 1, max: 9, significantDigits: 2, unit: 'g/s' })
	return { ...generateParametersRaw(), mdoto }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const cycleParameters = getCycleParameters(parameters)
	const energyParameters = getEnergyParameters(parameters)
	const { q23, q41, wn } = energyParameters
	const mdot = parameters.mdoto.simplify()
	const qin = q41
	const qout = q23.abs()
	const COP = qout.divide(wn.abs()).setUnit('').setMinimumSignificantDigits(2)
	const epsilon = COP.subtract(1)
	const Ph = qout.multiply(mdot).setUnit('W')
	return { ...parameters, ...energyParameters, ...cycleParameters, mdot, qin, qout, epsilon, COP, Ph }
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
				case 1: return gradeFields(data, { epsilon: gradeEnergyQuantity, COP: gradeEnergyQuantity })
				case 2: return gradeFields(data, { Ph: gradeCalculatedQuantity })
			}
		default: return gradeFields(data, { epsilon: gradeEnergyQuantity, COP: gradeEnergyQuantity, Ph: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
