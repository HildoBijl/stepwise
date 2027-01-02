import { randomNumber } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCycleQuantity } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateClosedCycle',
	...createStepExerciseMetadata(['calculateProcessStep', 'calculateProcessStep', 'calculateProcessStep']),
} satisfies StepExerciseMetadata

// Parameters.
const { air } = gasProperties
export function generateParameters() {
		const p1o = getRandomQuantity({ min: 0.9, max: 1.0, decimals: 2, unit: 'bar' })
		const V1o = getRandomQuantity({ min: 300, max: 600, significantDigits: 2, unit: 'cm^3' }).setDecimals(0)
		const T1o = getRandomQuantity({ min: 1, max: 30, decimals: 0, unit: 'degC' })
		const volumeFactor = randomNumber(15, 25)
		const p2o = p1o.multiply(Math.pow(volumeFactor, air.k.number)).setDecimals(0).roundToPrecision()
		const pressureFactor = randomNumber(1.3, 1.6)
		const p3o = p2o.multiply(pressureFactor).setDecimals(0).roundToPrecision()
		return { p1o, V1o, T1o, p2o, p3o }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
export function getSolution(parameters: ExerciseParameters) {
	const { p1o, V1o, T1o, p2o, p3o } = parameters
		const { Rs, k } = air
		const p1 = p1o.simplify()
		const V1 = V1o.simplify()
		const T1 = T1o.simplify()
		const p2 = p2o.simplify()
		const p3 = p3o.simplify()
		const m = p1.multiply(V1).divide(Rs.multiply(T1)).setUnit('kg')
		const mRs = m.multiply(Rs)
		const V2 = V1.multiply(Math.pow(p1.number / p2.number, 1 / k.number))
		const T2 = p2.multiply(V2).divide(mRs).setUnit('K')
		const V3 = V2
		const T3 = p3.multiply(V3).divide(mRs).setUnit('K')
		const V4 = V1
		const p4 = p3.multiply(Math.pow(V3.number / V4.number, k.number))
		const T4 = p4.multiply(V4).divide(mRs).setUnit('K')
		return { ...parameters, m, Rs, k, p1, V1, T1, p2, V2, T2, p3, V3, T3, p4, V4, T4 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCycleQuantity,
			V1: gradeCycleQuantity,
			T1: gradeCycleQuantity,
			p2: gradeCycleQuantity,
			V2: gradeCycleQuantity,
			T2: gradeCycleQuantity,
		})
		case 2: return gradeFields(data, { p3: gradeCycleQuantity, V3: gradeCycleQuantity, T3: gradeCycleQuantity })
		case 3: return gradeFields(data, { p4: gradeCycleQuantity, V4: gradeCycleQuantity, T4: gradeCycleQuantity })
		default: return gradeFields(data, {
			p1: gradeCycleQuantity,
			V1: gradeCycleQuantity,
			T1: gradeCycleQuantity,
			p2: gradeCycleQuantity,
			V2: gradeCycleQuantity,
			T2: gradeCycleQuantity,
			p3: gradeCycleQuantity,
			V3: gradeCycleQuantity,
			T3: gradeCycleQuantity,
			p4: gradeCycleQuantity,
			V4: gradeCycleQuantity,
			T4: gradeCycleQuantity,
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
