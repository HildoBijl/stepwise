import { sample, randomNumber } from '@step-wise/js-utils'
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
	const V1o = getRandomQuantity({ min: 20, max: 80, significantDigits: 2, unit: 'l' })
	const T1o = getRandomQuantity({ min: 1, max: 30, decimals: 0, unit: 'degC' })
	const p1o = getRandomQuantity({ min: 2, max: 3, significantDigits: 2, unit: 'bar' })
	const scale = randomNumber(2, 4)
	const V3o = V1o.multiply(scale).roundToPrecision()
	const { Rs } = gasProperties[medium]
	const mo = p1o.setUnit('Pa').multiply(V1o.setUnit('m^3')).divide(Rs.multiply(T1o.setUnit('K'))).setUnit('g').roundToPrecision()
	return { medium, mo, p1o, T1o, V3o }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
export function getSolution(parameters: ExerciseParameters) {
	const { medium, mo, p1o, T1o, V3o } = parameters
	const { Rs } = gasProperties[medium]
	const m = mo.simplify()
	const p1 = p1o.simplify()
	const T1 = T1o.simplify()
	const V3 = V3o.simplify()
	const mRs = m.multiply(Rs)
	const V1 = mRs.multiply(T1).divide(p1).setUnit('m^3')
	const p3 = p1
	const T3 = p3.multiply(V3).divide(mRs).setUnit('K')
	const T2 = T3
	const V2 = V1
	const p2 = mo.multiply(Rs).multiply(T2).divide(V2).setUnit('Pa')
	return { ...parameters, m, Rs, p1, V1, T1, p2, V2, T2, p3, V3, T3 }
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
			p3: gradeCalculatedQuantity,
			V3: gradeCalculatedQuantity,
			T3: gradeCalculatedQuantity,
		})
		case 2: return gradeFields(data, { p2: gradeCalculatedQuantity, V2: gradeCalculatedQuantity, T2: gradeCalculatedQuantity })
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
