import { sample } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateOpenCycle',
	...createStepExerciseMetadata(['calculateOpenProcessStep', 'calculateOpenProcessStep']),
} satisfies StepExerciseMetadata

// Parameters.
const media = ['air', 'argon', 'carbonMonoxide', 'helium', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
export function generateParameters() {
	const medium = sample(media)
	const T1o = getRandomQuantity({ min: 1, max: 30, decimals: 0, unit: 'degC' })
	const p1o = getRandomQuantity({ min: 1, max: 2, significantDigits: 2, unit: 'bar' })
	const p2o = getRandomQuantity({ min: 6, max: 12, significantDigits: 2, unit: 'bar' })
	return { medium, p1o, T1o, p2o }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
export function getSolution(parameters: ExerciseParameters) {
	const { medium, p1o, T1o, p2o } = parameters
	const { Rs, k } = gasProperties[medium]
	const p1 = p1o.simplify()
	const T1 = T1o.simplify()
	const p2 = p2o.simplify()
	const v1 = Rs.multiply(T1).divide(p1).setUnit('m^3/kg')
	const T2 = T1
	const v2 = Rs.multiply(T2).divide(p2).setUnit('m^3/kg')
	const p3 = p1
	const v3 = v2.multiply(Math.pow(p2.number / p3.number, 1 / k.number))
	const T3 = p3.multiply(v3).divide(Rs).setUnit('K')
	return { ...parameters, medium, Rs, k, p1, v1, T1, p2, v2, T2, p3, v3, T3 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			v1: gradeCalculatedQuantity,
			T1: gradeCalculatedQuantity,
			p2: gradeCalculatedQuantity,
			v2: gradeCalculatedQuantity,
			T2: gradeCalculatedQuantity,
		})
		case 2: return gradeFields(data, { p3: gradeCalculatedQuantity, v3: gradeCalculatedQuantity, T3: gradeCalculatedQuantity })
		default: return gradeFields(data, {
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
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
