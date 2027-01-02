import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateOpenProcessStep',
	...createStepExerciseMetadata(['gasLaw', 'recognizeProcessTypes', 'gasLaw']),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs, k } = gasProperties.air
function generateParameters() {
	const p1o = getRandomQuantity({ min: 6, max: 14, unit: 'bar', significantDigits: 2 })
	const T0o = getRandomQuantity({ min: 275, max: 300, unit: 'K' })
	const T1o = T0o.multiply(Math.pow(p1o.number, 1 - 1 / k.number)).setDecimals(-1).roundToPrecision().setDecimals(0)
	const T2o = getRandomQuantity({ min: 900, max: 1300, unit: 'K', decimals: -1 }).setDecimals(0)
	return { p1o, T1o, T2o, processMapping: generateMultipleChoiceMapping({ numChoices: 4, randomOrder: true }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p1o, T1o, T2o } = parameters
	const p1 = p1o.simplify()
	const T1 = T1o.simplify()
	const T2 = T2o.simplify()
	const p2 = p1
	const v1 = Rs.multiply(T1).divide(p1).setUnit('m^3/kg')
	const v2 = Rs.multiply(T2).divide(p2).setUnit('m^3/kg')
	return { ...parameters, process: 0, Rs, p1, p2, v1, v2, T1, T2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			v1: gradeCalculatedQuantity,
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
		})
		case 2: return gradeFields(data, { process: gradeMultipleChoice })
		case 3: return gradeFields(data, {
			p2: gradeCalculatedQuantity,
			v2: gradeCalculatedQuantity,
			T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
		})
		default: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			v1: gradeCalculatedQuantity,
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
			p2: gradeCalculatedQuantity,
			v2: gradeCalculatedQuantity,
			T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
