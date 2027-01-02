import { randomNumber } from '@step-wise/js-utils'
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
const { k } = gasProperties.air
function generateParameters() {
	let V1 = getRandomQuantity({ min: 150, max: 900, decimals: -1, unit: 'm^3' })
	const pressureRatio = randomNumber(7, 11)
	const V2 = V1.multiply(Math.pow(pressureRatio, 1 / k.number)).roundToPrecision()
	V1 = V1.setDecimals(0)
	const p2 = new Quantity('1.0 bar')
	const p1 = p2.multiply(Math.pow(V2.number / V1.number, k.number)).setDecimals(1).roundToPrecision()
	return { p1, p2, V1, V2, processMapping: generateMultipleChoiceMapping({ numChoices: 5, randomOrder: true }), eqMapping: generateMultipleChoiceMapping({ numChoices: 10, randomOrder: true, pick: 5, include: [6, 7] }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p1, p2, V1, V2 } = parameters
	const V1s = V1
	const V2s = V2
	const p1s = p1.simplify()
	const p2s = p2.simplify()
	const Q = new Quantity('0 J')
	const W = p2s.multiply(V2s).subtract(p1s.multiply(V1s)).multiply(-1 / (k.number - 1)).setUnit('J')
	return { ...parameters, process: 3, eq: 6, k, p1s, p2s, V1s, V2s, Q, W }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, { process: gradeMultipleChoice })
		case 2: return gradeFields(data, { eq: gradeMultipleChoice })
		case 3: return gradeFields(data, { k: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 2 } }) })
		case 4:
			switch (substep) {
				case 1: return gradeFields(data, {
					V1s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
					V2s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
				})
				case 2: return gradeFields(data, {
					p1s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
					p2s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
				})
			}
		default: return gradeFields(data, {
			Q: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 2 } }),
			W: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 2 } }),
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
