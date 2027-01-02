import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

import { generateParameters } from '../calculateWithSpecificQuantities/calculateWithSpecificQuantitiesBoiler.ts'

// Metadata.
const metadata = {
	skill: 'calculateWithEnthalpy',
	...createStepExerciseMetadata(['calculateWithSpecificQuantities', 'calculateSpecificHeatAndMechanicalWork', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { Q, m } = parameters
	const Qs = Q.simplify()
	const q = Qs.divide(m).setUnit('kJ/kg')
	const c = new Quantity('4186 J/kg * degC')
	const dT = q.divide(c).simplify()
	const wt = new Quantity('0 kJ/kg')
	const dh = q.subtract(wt)
	return { ...parameters, Qs, q, c, dT, wt, dh }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { q: gradeCalculatedQuantity })
		case 2: return gradeFields(data, { wt: gradeCalculatedQuantity })
		default: return gradeFields(data, { dh: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
