import { randomNumber } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateWithInternalEnergy',
	...createStepExerciseMetadata(['calculateHeatAndWork', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const { k } = gasProperties.helium
function generateParameters() {
	const factor = randomNumber(1.1, 1.25)
	const p = getRandomQuantity({ min: 1.01, max: 1.10, decimals: 2, unit: 'bar' })
	const V1 = getRandomQuantity({ min: 3, max: 10, significantDigits: 2, unit: 'l' })
	const V2 = V1.multiply(factor).roundToPrecision()
	return { p, V1, V2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p, V1, V2 } = parameters
	const ps = p.simplify()
	const V1s = V1.simplify()
	const V2s = V2.simplify()
	const W = ps.multiply(V2s.subtract(V1s)).setUnit('J').setMinimumSignificantDigits(2)
	const Q = W.multiply(k.number / (k.number - 1)).setMinimumSignificantDigits(2)
	const dU = Q.subtract(W).setMinimumSignificantDigits(2)
	return { ...parameters, k, ps, V1s, V2s, Q, W, dU }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { Q: gradeCalculatedQuantity, W: gradeCalculatedQuantity })
		default: return gradeFields(data, { dU: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
