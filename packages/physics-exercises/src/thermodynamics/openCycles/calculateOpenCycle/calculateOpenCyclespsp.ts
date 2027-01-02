import { gradeFields } from '@step-wise/grading'
import type { StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCycleQuantity } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateOpenCycle',
	...createStepExerciseMetadata(['calculateOpenProcessStep', 'calculateOpenProcessStep', 'calculateOpenProcessStep']),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs, k } = gasProperties.air
export function generateParameters() {
	const T1o = getRandomQuantity({ min: 1, max: 30, decimals: 0, unit: 'degC' })
	const p1o = new Quantity('1.0 bar')
	const p2o = getRandomQuantity({ min: 6, max: 12, significantDigits: 2, unit: 'bar' })
	const T3o = getRandomQuantity({ min: 900, max: 1200, decimals: -1, unit: 'degC' })
	return { p1o, T1o, p2o, T3o }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
export function getSolution(parameters: ExerciseParameters) {
	const { p1o, T1o, p2o, T3o } = parameters
	const p1 = p1o.simplify()
	const T1 = T1o.simplify()
	const p2 = p2o.simplify()
	const T3 = T3o.simplify()
	const p3 = p2
	const p4 = p1
	const factor = Math.pow(p2.number / p1.number, 1 - 1 / k.number)
	const T2 = T1.multiply(factor)
	const T4 = T3.divide(factor)
	const v1 = Rs.multiply(T1).divide(p1).setUnit('m^3/kg')
	const v2 = Rs.multiply(T2).divide(p2).setUnit('m^3/kg')
	const v3 = Rs.multiply(T3).divide(p3).setUnit('m^3/kg')
	const v4 = Rs.multiply(T4).divide(p4).setUnit('m^3/kg')
	return { ...parameters, Rs, k, p1, v1, T1, p2, v2, T2, p3, v3, T3, p4, v4, T4 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCycleQuantity,
			v1: gradeCycleQuantity,
			T1: gradeCycleQuantity,
			p2: gradeCycleQuantity,
			v2: gradeCycleQuantity,
			T2: gradeCycleQuantity,
		})
		case 2: return gradeFields(data, { p3: gradeCycleQuantity, v3: gradeCycleQuantity, T3: gradeCycleQuantity })
		case 3: return gradeFields(data, { p4: gradeCycleQuantity, v4: gradeCycleQuantity, T4: gradeCycleQuantity })
		default: return gradeFields(data, {
			p1: gradeCycleQuantity,
			v1: gradeCycleQuantity,
			T1: gradeCycleQuantity,
			p2: gradeCycleQuantity,
			v2: gradeCycleQuantity,
			T2: gradeCycleQuantity,
			p3: gradeCycleQuantity,
			v3: gradeCycleQuantity,
			T3: gradeCycleQuantity,
			p4: gradeCycleQuantity,
			v4: gradeCycleQuantity,
			T4: gradeCycleQuantity,
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
