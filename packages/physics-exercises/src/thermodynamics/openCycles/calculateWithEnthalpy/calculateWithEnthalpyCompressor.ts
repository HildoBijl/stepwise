import { randomNumber } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateWithEnthalpy',
	...createStepExerciseMetadata(['solveLinearEquation', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs, k, cp } = gasProperties.air
function generateParameters() {
	const n = randomNumber(1.2, 1.38)
	const pressureRatio = randomNumber(6, 9)
	const T1 = getRandomQuantity({ min: 5, max: 25, decimals: 0, unit: 'degC' })
	const T2 = T1.simplify().multiply(Math.pow(pressureRatio, 1 - 1 / k.number)).setUnit('degC').roundToPrecision()
	const wt = Rs.multiply(-n / (n - 1)).multiply(T2.subtract(T1)).setUnit('kJ/kg')
	return { T1, T2, wt }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { T1, T2, wt } = parameters
	const wts = wt.simplify()
	const cpSimplified = cp.simplify()
	const dh = cpSimplified.multiply(T2.subtract(T1)).setUnit('J/kg')
	const q = dh.add(wts)
	return { ...parameters, cp: cpSimplified, wts, dh, q }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { dh: gradeCalculatedQuantity })
		default: return gradeFields(data, { q: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
