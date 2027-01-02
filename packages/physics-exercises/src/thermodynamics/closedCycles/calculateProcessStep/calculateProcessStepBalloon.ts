import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCycleQuantity } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateProcessStep',
	...createStepExerciseMetadata(['gasLaw', 'recognizeProcessTypes', 'gasLaw']),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs } = gasProperties.air
function generateParameters() {
	const p1 = getRandomQuantity({ min: 1.02, max: 1.09, unit: 'bar' })
	const V1 = getRandomQuantity({ min: 3, max: 9, significantDigits: 2, unit: 'l' })
	const T1 = getRandomQuantity({ min: 10, max: 25, significantDigits: 2, unit: 'degC' })
	const T2 = new Quantity('100 degC')
	const m = p1.setUnit('Pa').multiply(V1.setUnit('m^3')).divide(Rs.multiply(T1.setUnit('K'))).setUnit('g').roundToPrecision()
	return { m, V1, T1, T2, processMapping: generateMultipleChoiceMapping({ numChoices: 4, randomOrder: true }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { m, V1, T1, T2 } = parameters
	const ms = m.simplify()
	const V1s = V1.simplify()
	const T1s = T1.simplify()
	const T2s = T2.simplify()
	const p1 = ms.multiply(Rs).multiply(T1s).divide(V1s).setUnit('Pa')
	const p2 = p1
	const V2 = ms.multiply(Rs).multiply(T2s).divide(p2).setUnit('m^3')
	return { ...parameters, process: 0, m, V1, T1, T2, ms, Rs, p1, p2, V1s, V2, T1s, T2s }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCycleQuantity,
			V1: gradeCycleQuantity,
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 } }),
		})
		case 2: return gradeFields(data, { process: gradeMultipleChoice })
		case 3: return gradeFields(data, {
			p2: gradeCycleQuantity,
			V2: gradeCycleQuantity,
			T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 } }),
		})
		default: return gradeFields(data, {
			p1: gradeCycleQuantity,
			V1: gradeCycleQuantity,
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 } }),
			p2: gradeCycleQuantity,
			V2: gradeCycleQuantity,
			T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 } }),
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
