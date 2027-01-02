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
	...createStepExerciseMetadata(['poissonsLaw', 'calculateHeatAndWork', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs, cv } = gasProperties.air
function generateParameters() {
	const n = getRandomQuantity({ min: 1.1, max: 1.3, decimals: 1, unit: '' })
	const p2 = getRandomQuantity({ min: 1.3, max: 1.8, decimals: 2, unit: 'bar' })
	const V2 = getRandomQuantity({ min: 300, max: 600, significantDigits: 2, unit: 'cm^3' }).setDecimals(0)
	const volumeFactor = randomNumber(15, 25)
	const V1 = V2.divide(volumeFactor).setDecimals(0).roundToPrecision()
	const p1 = p2.multiply(Math.pow(volumeFactor, n.number)).setDecimals(0).roundToPrecision()
	return { p1, V1, V2, n }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p1, V1, V2, n } = parameters
	const p1s = p1.simplify()
	const V1s = V1.simplify()
	const V2s = V2.simplify()
	const cvSimplified = cv.simplify()
	const p2 = p1s.multiply(Math.pow(V1s.number / V2s.number, n.number))
	const p2s = p2.simplify()
	const diff = p2s.multiply(V2s).subtract(p1s.multiply(V1s)).setUnit('J')
	const c = cvSimplified.subtract(Rs.divide(n.number - 1))
	const Q = c.divide(Rs).multiply(diff).setUnit('J').setMinimumSignificantDigits(2)
	const W = diff.multiply(-1 / (n.number - 1)).setMinimumSignificantDigits(2)
	const dU = Q.subtract(W).setMinimumSignificantDigits(2)
	return { ...parameters, cv: cvSimplified, Rs, c, p1s, V1s, p2, p2s, V2s, n, Q, W, dU }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { p2: gradeCalculatedQuantity })
		case 2: return gradeFields(data, { Q: gradeCalculatedQuantity, W: gradeCalculatedQuantity })
		default: return gradeFields(data, { dU: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
