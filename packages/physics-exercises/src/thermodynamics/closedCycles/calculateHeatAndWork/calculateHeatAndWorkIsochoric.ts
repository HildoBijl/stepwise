import { sample } from '@step-wise/js-utils'
import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

// Metadata.
const metadata = {
	skill: 'calculateHeatAndWork',
	...createStepExerciseMetadata(['recognizeProcessTypes', undefined, 'specificHeatRatio', ['calculateWithVolume', 'calculateWithPressure'], undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const gases = ['air', 'carbonMonoxide', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
function generateParameters() {
	const gas = sample(gases)
	const V = getRandomQuantity({ min: 20, max: 200, decimals: -1, unit: 'l' }).setDecimals(0)
	const p1 = getRandomQuantity({ min: 6, max: 12, decimals: 0, unit: 'bar' })
	const p2 = getRandomQuantity({ min: 13, max: 24, decimals: 0, unit: 'bar' })
	return { gas, V, p1, p2, processMapping: generateMultipleChoiceMapping({ numChoices: 5, randomOrder: true }), eqMapping: generateMultipleChoiceMapping({ numChoices: 10, randomOrder: true, pick: 5, include: [2, 3] }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { gas, V, p1, p2 } = parameters
	const { k } = gasProperties[gas]
	const Vs = V.simplify()
	const p1s = p1.simplify()
	const p2s = p2.simplify()
	const Q = Vs.multiply(p2s.subtract(p1s)).multiply(1 / (k.number - 1)).setUnit('J')
	const W = new Quantity('0 J')
	return { ...parameters, gas, process: 1, eq: 2, k, Vs, p1s, p2s, Q, W }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, { process: gradeMultipleChoice })
		case 2: return gradeFields(data, { eq: gradeMultipleChoice })
		case 3: return gradeFields(data, { k: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015, significantDigitTolerance: 2 } }) })
		case 4:
			switch (substep) {
				case 1: return gradeFields(data, { Vs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }) })
				case 2: return gradeFields(data, {
					p1s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
					p2s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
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
