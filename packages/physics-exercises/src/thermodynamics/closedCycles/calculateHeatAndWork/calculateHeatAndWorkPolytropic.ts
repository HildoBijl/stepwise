import { randomNumber } from '@step-wise/js-utils'
import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

// Metadata.
const metadata = {
	skill: 'calculateHeatAndWork',
	...createStepExerciseMetadata(['recognizeProcessTypes', undefined, ['specificGasConstant', 'specificHeats'], undefined, ['calculateWithMass', 'calculateWithTemperature'], undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs, cv } = gasProperties.air
function generateParameters() {
	const n = getRandomQuantity({ min: 1.1, max: 1.35, decimals: 2, unit: '' })
	const m = getRandomQuantity({ min: 0.3, max: 1.5, significantDigits: 2, unit: 'g' })
	const T1 = getRandomQuantity({ min: 5, max: 30, significantDigits: 2, unit: 'degC' })
	const pressureRatio = randomNumber(2, 4)
	const T2 = T1.setUnit('K').multiply(Math.pow(pressureRatio, 1 - 1 / n.number)).setUnit('degC').roundToPrecision()
	return { m, T1, T2, n, processMapping: generateMultipleChoiceMapping({ numChoices: 5, randomOrder: true }), eqMapping: generateMultipleChoiceMapping({ numChoices: 10, randomOrder: true, pick: 5, include: [8, 9] }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { m, T1, T2, n } = parameters
	const ms = m.simplify()
	const T1s = T1
	const T2s = T2
	const cvSimplified = cv.simplify()
	const c = cvSimplified.subtract(Rs.divide(n.number - 1))
	const mdT = m.multiply(T2s.subtract(T1s))
	const Q = mdT.multiply(c).setUnit('J')
	const W = mdT.multiply(Rs).divide(1 - n.number).setUnit('J')
	return { ...parameters, process: 4, eq: 9, Rs, cv: cvSimplified, n, ms, c, T1s, T2s, Q, W }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, { process: gradeMultipleChoice })
		case 2: return gradeFields(data, { eq: gradeMultipleChoice })
		case 3:
			switch (substep) {
				case 1: return gradeFields(data, { Rs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01 } }) })
				case 2: return gradeFields(data, { cv: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01 } }) })
			}
		case 4: return gradeFields(data, { c: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02, significantDigitTolerance: 2 } }) })
		case 5:
			switch (substep) {
				case 1: return gradeFields(data, { ms: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 }, unit: { target: 'unchanged' } }) })
				case 2: return gradeFields(data, {
					T1s: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } }),
					T2s: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } }),
				})
			}
		default: return gradeFields(data, {
			Q: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02, significantDigitTolerance: 2 } }),
			W: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02, significantDigitTolerance: 2 } }),
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
