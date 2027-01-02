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
	...createStepExerciseMetadata(['recognizeProcessTypes', undefined, 'specificGasConstant', 'gasLaw', ['calculateWithMass', 'calculateWithTemperature'], undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const gases = ['air', 'carbonMonoxide', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
function generateParameters() {
	const gas = sample(gases)
	const m = getRandomQuantity({ min: 0.5, max: 6, significantDigits: 2, unit: 'kg' })
	const T = getRandomQuantity({ min: 6, max: 30, decimals: 0, unit: 'degC' })
	const p1 = getRandomQuantity({ min: 2, max: 9, decimals: 1, unit: 'bar' })
	const p2 = getRandomQuantity({ min: 10, max: 30, decimals: 0, unit: 'bar' })
	return { gas, m, T, p1, p2, processMapping: generateMultipleChoiceMapping({ numChoices: 5, randomOrder: true }), eqMapping: generateMultipleChoiceMapping({ numChoices: 10, randomOrder: true, pick: 5, include: [4, 5] }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { gas, m, T, p1, p2 } = parameters
	const { Rs } = gasProperties[gas]
	const Ts = T.simplify()
	const ms = m
	const ratio = p1.divide(p2).simplify()
	const Q = ms.multiply(Rs).multiply(Ts).multiply(Math.log(ratio.number)).setUnit('J')
	const W = Q
	return { ...parameters, gas, process: 2, eq: 5, Rs, ratio, ms, Ts, p1, p2, Q, W }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, { process: gradeMultipleChoice })
		case 2: return gradeFields(data, { eq: gradeMultipleChoice })
		case 3: return gradeFields(data, { Rs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 2 } }) })
		case 4: return gradeFields(data, { ratio: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 2 } }) })
		case 5:
			switch (substep) {
				case 1: return gradeFields(data, { ms: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { target: 'unchanged' } }) })
				case 2: return gradeFields(data, { Ts: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 }, unit: { target: 'unchanged' } }) })
			}
		default: return gradeFields(data, {
			Q: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 2 } }),
			W: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 2 } }),
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
