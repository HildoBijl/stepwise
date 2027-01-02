import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

import { gradeEnergyQuantity } from '../../grading.ts'

import { generateParameters as generateParametersRaw, getSolution as getCycleParameters } from '../calculateOpenCycle/calculateOpenCycleTsp.ts'
import { getSolution as getEnergyParameters } from '../createOpenCycleEnergyOverview/createOpenCycleEnergyOverviewTsp.ts'

// Metadata.
const metadata = {
	skill: 'analyseOpenCycle',
	...createStepExerciseMetadata(['calculateOpenCycle', 'createOpenCycleEnergyOverview', ['calculateWithCOP', 'massFlowTrick']]),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const mdoto = getRandomQuantity({ min: 1, max: 10, significantDigits: 2, unit: 'g/s' })
	return { ...generateParametersRaw(), mdoto }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const cycleParameters = getCycleParameters(parameters)
	const energyParameters = getEnergyParameters(parameters)
	const { q31, wn } = energyParameters
	const mdot = parameters.mdoto.simplify()
	const qin = q31
	const epsilon = qin.divide(wn.abs()).setUnit('').setMinimumSignificantDigits(2)
	const COP = epsilon.add(1)
	const Pc = qin.multiply(mdot).setUnit('W')
	return { ...parameters, ...energyParameters, ...cycleParameters, mdot, qin, epsilon, COP, Pc }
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
		})
		case 2: return gradeFields(data, {
			q12: gradeCalculatedQuantity,
			wt12: gradeCalculatedQuantity,
			q23: gradeCalculatedQuantity,
			wt23: gradeCalculatedQuantity,
			q31: gradeCalculatedQuantity,
			wt31: gradeCalculatedQuantity,
		})
		case 3:
			switch (substep) {
				case 1: return gradeFields(data, { epsilon: gradeEnergyQuantity, COP: gradeEnergyQuantity })
				case 2: return gradeFields(data, { Pc: gradeCalculatedQuantity })
			}
		default: return gradeFields(data, { epsilon: gradeEnergyQuantity, COP: gradeEnergyQuantity, Pc: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
