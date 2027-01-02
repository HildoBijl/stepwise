import { sample } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateClosedCycle',
	...createStepExerciseMetadata(['calculateProcessStep', 'calculateProcessStep']),
} satisfies StepExerciseMetadata

// Parameters.
const media = ['air', 'argon', 'carbonMonoxide', 'helium', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
export function generateParameters() {
		const medium = sample(media)
		const V1o = getRandomQuantity({ min: 1, max: 3, significantDigits: 2, unit: 'm^3' })
		const T1o = getRandomQuantity({ min: 1, max: 30, decimals: 0, unit: 'degC' })
		const p1o = getRandomQuantity({ min: 1, max: 2, significantDigits: 2, unit: 'bar' })
		const p2o = getRandomQuantity({ min: 6, max: 12, significantDigits: 2, unit: 'bar' })
		return { medium, p1o, V1o, T1o, p2o }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
export function getSolution(parameters: ExerciseParameters) {
	const { medium, p1o, V1o, T1o, p2o } = parameters
		const { Rs, k } = gasProperties[medium]
		const p1 = p1o.simplify()
		const V1 = V1o.simplify()
		const T1 = T1o.simplify()
		const p2 = p2o.simplify()
		const m = p1.multiply(V1).divide(Rs.multiply(T1)).setUnit('kg')
		const mRs = m.multiply(Rs)
		const T2 = T1
		const V2 = mRs.multiply(T2).divide(p2).setUnit('m^3')
		const V3 = V1
		const p3 = p2o.multiply(Math.pow(V2.number / V3.number, k.number))
		const T3 = p3.multiply(V3).divide(mRs).setUnit('K')
		return { ...parameters, medium, m, Rs, k, p1, V1, T1, p2, V2, T2, p3, V3, T3 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			V1: gradeCalculatedQuantity,
			T1: gradeCalculatedQuantity,
			p2: gradeCalculatedQuantity,
			V2: gradeCalculatedQuantity,
			T2: gradeCalculatedQuantity,
		})
		case 2: return gradeFields(data, { p3: gradeCalculatedQuantity, V3: gradeCalculatedQuantity, T3: gradeCalculatedQuantity })
		default: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			V1: gradeCalculatedQuantity,
			T1: gradeCalculatedQuantity,
			p2: gradeCalculatedQuantity,
			V2: gradeCalculatedQuantity,
			T2: gradeCalculatedQuantity,
			p3: gradeCalculatedQuantity,
			V3: gradeCalculatedQuantity,
			T3: gradeCalculatedQuantity,
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
