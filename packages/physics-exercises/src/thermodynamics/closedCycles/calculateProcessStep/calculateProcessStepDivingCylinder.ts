import { randomInteger } from '@step-wise/js-utils'
import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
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
const { Rs } = gasProperties.oxygen
function generateParameters() {
	const p1 = getRandomQuantity({ min: 180, max: 300, significantDigits: 2, unit: 'bar' })
	const V1 = getRandomQuantity({ min: 3, max: 18, significantDigits: randomInteger(2, 3), unit: 'l' })
	const T1 = getRandomQuantity({ min: 20, max: 35, significantDigits: 2, unit: 'degC' })
	const T2 = getRandomQuantity({ min: 5, max: 15, significantDigits: 2, unit: 'degC' })
	const m = p1.multiply(V1).divide(Rs.multiply(T1.setUnit('K'))).setUnit('kg').roundToPrecision()
	return { m, p1, T1, T2, processMapping: generateMultipleChoiceMapping({ numChoices: 4, randomOrder: true }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { m, p1, T1, T2 } = parameters
	const p1s = p1.simplify()
	const T1s = T1.simplify()
	const T2s = T2.simplify()
	const V1 = m.multiply(Rs).multiply(T1s).divide(p1s).setUnit('m^3')
	const V2 = V1
	const p2 = m.multiply(Rs).multiply(T2s).divide(V2).setUnit('Pa')
	return { ...parameters, process: 1, m, p1, T1, T2, Rs, p1s, p2, V1, V2, T1s, T2s }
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
