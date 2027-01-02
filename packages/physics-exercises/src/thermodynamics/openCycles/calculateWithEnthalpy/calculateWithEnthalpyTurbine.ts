import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateWithEnthalpy',
	...createStepExerciseMetadata(['massFlowTrick', 'calculateSpecificHeatAndMechanicalWork', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const mdot = getRandomQuantity({ min: 10, max: 50, decimals: 0, unit: 'kg/s' })
	const wt = getRandomQuantity({ min: 600, max: 1200, unit: 'kJ/kg' })
	const P = mdot.multiply(wt).setUnit('MW').roundToPrecision()
	return { P, mdot }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { P, mdot } = parameters
	const Ps = P.simplify()
	const wt = P.divide(mdot).setUnit('kJ/kg')
	const q = new Quantity('0 kJ/kg')
	const dh = q.subtract(wt)
	return { ...parameters, Ps, q, wt, dh }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { wt: gradeCalculatedQuantity })
		case 2: return gradeFields(data, { q: gradeCalculatedQuantity })
		default: return gradeFields(data, { dh: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
