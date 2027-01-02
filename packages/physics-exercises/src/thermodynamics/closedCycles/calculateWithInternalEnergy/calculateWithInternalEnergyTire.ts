import { randomNumber } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateWithInternalEnergy',
	...createStepExerciseMetadata(['gasLaw', 'specificHeats', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs, cv } = gasProperties.air
function generateParameters() {
	const T1 = getRandomQuantity({ min: 5, max: 30, decimals: 0, unit: 'degC' })
	const p2 = getRandomQuantity({ min: 2.5, max: 3.8, significantDigits: 2, unit: 'bar' })
	const V2 = getRandomQuantity({ min: 1, max: 3, significantDigits: 2, unit: 'l' })
	const n = randomNumber(1.1, 1.3)
	const T2 = T1.setUnit('K').multiply(Math.pow(p2.number, (n - 1) / n)).setUnit('degC').roundToPrecision()
	return { T1, p2, V2, T2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { T1, p2, V2, T2 } = parameters
	const T1s = T1.simplify()
	const p2s = p2.simplify()
	const V2s = V2.simplify()
	const T2s = T2.simplify()
	const cvSimplified = cv.simplify()
	const m = p2s.multiply(V2s).divide(Rs.multiply(T2s)).setUnit('kg')
	const dU = m.multiply(cvSimplified).multiply(T2s.subtract(T1s)).setUnit('J')
	return { ...parameters, cv: cvSimplified, Rs, T1s, p2s, V2s, T2s, m, dU }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { m: gradeCalculatedQuantity })
		case 2: return gradeFields(data, { cv: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02 } }) })
		default: return gradeFields(data, { dU: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
