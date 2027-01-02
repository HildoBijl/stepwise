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
	...createStepExerciseMetadata(['calculateProcessStep', 'calculateProcessStep', 'calculateProcessStep']),
} satisfies StepExerciseMetadata

// Parameters.
const media = ['air', 'argon', 'carbonMonoxide', 'helium', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
export function generateParameters() {
	const medium = sample(media)
	const V1o = getRandomQuantity({ min: 4, max: 30, significantDigits: 2, unit: 'l' })
	const T1o = getRandomQuantity({ min: 1, max: 30, decimals: 0, unit: 'degC' })
	const p1o = getRandomQuantity({ min: 1, max: 2, significantDigits: 2, unit: 'bar' })
	const p2o = getRandomQuantity({ min: 6, max: 12, significantDigits: 2, unit: 'bar' })
	const p4o = getRandomQuantity({ min: 6, max: 12, significantDigits: 2, unit: 'bar' })
	const { Rs } = gasProperties[medium]
	const mo = p1o.setUnit('Pa').multiply(V1o.setUnit('m^3')).divide(Rs.multiply(T1o.setUnit('K'))).setUnit('g').roundToPrecision()
	return { medium, mo, p1o, V1o, p2o, p4o }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
export function getSolution(parameters: ExerciseParameters) {
	const { medium, mo, p1o, V1o, p2o, p4o } = parameters
	const { Rs, k } = gasProperties[medium]
	const m = mo.simplify()
	const p1 = p1o.simplify()
	const V1 = V1o.simplify()
	const p2 = p2o.simplify()
	const p4 = p4o.simplify()
	const mRs = mo.multiply(Rs)
	const T1 = p1.multiply(V1).divide(mRs).setUnit('K')
	const V2 = V1.multiply(Math.pow(p1.number / p2.number, 1 / k.number))
	const T2 = p2.multiply(V2).divide(mRs).setUnit('K')
	const T4 = T1
	const V4 = mRs.multiply(T4).divide(p4).setUnit('m^3')
	const T3 = T2
	const V3 = V4.multiply(Math.pow(T4.number / T3.number, 1 / (k.number - 1)))
	const p3 = mRs.multiply(T3).divide(V3).setUnit('Pa')
	return { ...parameters, medium, m, Rs, k, p1, V1, T1, p2, V2, T2, p3, V3, T3, p4, V4, T4 }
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
		case 2: return gradeFields(data, { p4: gradeCalculatedQuantity, V4: gradeCalculatedQuantity, T4: gradeCalculatedQuantity })
		case 3: return gradeFields(data, { p3: gradeCalculatedQuantity, V3: gradeCalculatedQuantity, T3: gradeCalculatedQuantity })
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
			p4: gradeCalculatedQuantity,
			V4: gradeCalculatedQuantity,
			T4: gradeCalculatedQuantity,
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution: ({ parameters }) => getSolution(parameters), gradeInput })
