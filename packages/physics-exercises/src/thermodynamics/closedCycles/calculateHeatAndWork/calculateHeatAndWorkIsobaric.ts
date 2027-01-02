import { sample } from '@step-wise/js-utils'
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
	...createStepExerciseMetadata(['recognizeProcessTypes', undefined, ['specificHeats', 'specificGasConstant'], ['calculateWithMass', 'calculateWithTemperature'], undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const gases = ['air', 'carbonMonoxide', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
function generateParameters() {
	const gas = sample(gases)
	const m = getRandomQuantity({ min: 20, max: 200, significantDigits: 2, unit: 'g' })
	const T1 = getRandomQuantity({ min: 1, max: 10, decimals: 0, unit: 'degC' })
	const T2 = getRandomQuantity({ min: 30, max: 60, decimals: 0, unit: 'degC' })
	return { gas, m, T1, T2, processMapping: generateMultipleChoiceMapping({ numChoices: 5, randomOrder: true }), eqMapping: generateMultipleChoiceMapping({ numChoices: 10, randomOrder: true, pick: 5, include: [0, 1] }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { gas, m, T1, T2 } = parameters
	const { Rs } = gasProperties[gas]
	const cp = gasProperties[gas].cp.simplify()
	const T1s = T1
	const T2s = T2
	const ms = m.simplify()
	const dT = T2s.subtract(T1s)
	const Q = ms.multiply(cp).multiply(dT).setUnit('J')
	const W = ms.multiply(Rs).multiply(dT).setUnit('J')
	return { ...parameters, gas, process: 0, eq: 1, ms, T1s, T2s, cp, Rs, Q, W }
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
				case 1: return gradeFields(data, { cp: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015, significantDigitTolerance: 2 } }) })
				case 2: return gradeFields(data, { Rs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015, significantDigitTolerance: 2 } }) })
			}
		case 4:
			switch (substep) {
				case 1: return gradeFields(data, { ms: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 }, unit: { target: 'unchanged' } }) })
				case 2: return gradeFields(data, {
					T1s: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } }),
					T2s: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } }),
				})
			}
		default: return gradeFields(data, {
			Q: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015, significantDigitTolerance: 2 } }),
			W: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015, significantDigitTolerance: 2 } }),
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
