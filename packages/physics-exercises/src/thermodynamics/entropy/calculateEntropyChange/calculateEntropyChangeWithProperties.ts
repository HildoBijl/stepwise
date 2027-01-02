import { gradeFields } from '@step-wise/grading'
import type { StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateEntropyChange',
	...createStepExerciseMetadata(['calculateWithTemperature', ['specificGasConstant', 'specificHeats'], 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const { cv, cp, Rs } = gasProperties.air

export function generateParameters() {
	const n = getRandomQuantity({ min: 1.26, max: 1.38, significantDigits: 3, unit: '' })
	const T1o = getRandomQuantity({ min: 5, max: 30, decimals: 0, unit: 'degC' })
	const p1o = new Quantity('1.0 bar')
	const p2o = getRandomQuantity({ min: 6, max: 11, significantDigits: 2, unit: 'bar' })
	return { p1o, T1o, p2o, n }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
export function getSolution(parameters: ExerciseParameters) {
	const { p1o, T1o, p2o, n } = parameters
	const p1 = p1o
	const p2 = p2o
	const T1 = T1o.simplify()
	const T2 = T1.multiply(p2.divide(p1).value.toPower((n.number - 1) / n.number)).setDecimals(0)
	const ds = cp.multiply(Math.log(T2.number / T1.number)).subtract(Rs.multiply(Math.log(p2.number / p1.number))).setSignificantDigits(2)
	const c = cv.subtract(Rs.divide(n.number - 1)).setSignificantDigits(3)
	return { ...parameters, p1, p2, T1, T2, ds, cv, cp, Rs, c }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, { T2: gradeCalculatedQuantity })
		case 2:
			switch (substep) {
				case 1: return gradeFields(data, { Rs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02 } }) })
				case 2: return gradeFields(data, { cp: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02 } }) })
			}
		default: return gradeFields(data, { ds: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
