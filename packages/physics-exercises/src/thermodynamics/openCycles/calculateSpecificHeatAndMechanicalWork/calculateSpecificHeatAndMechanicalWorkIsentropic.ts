import { randomNumber } from '@step-wise/js-utils'
import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeEnergyQuantity } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateSpecificHeatAndMechanicalWork',
	...createStepExerciseMetadata(['recognizeProcessTypes', undefined, 'specificHeatRatio', ['calculateWithVolume', 'calculateWithPressure'], 'calculateWithSpecificQuantities']),
} satisfies StepExerciseMetadata

// Parameters.
const { k } = gasProperties.air
function generateParameters() {
	const v2o = getRandomQuantity({ min: 1.5, max: 1.8, decimals: 1, unit: 'm^3/kg' })
	const pressureRatio = randomNumber(7, 11)
	const v1o = v2o.multiply(Math.pow(1 / pressureRatio, 1 / k.number)).roundToPrecision()
	const p2o = new Quantity('1.0 bar')
	const p1o = p2o.multiply(Math.pow(v2o.number / v1o.number, k.number)).setDecimals(1).roundToPrecision()
	return { p1o, p2o, v1o, v2o, processMapping: generateMultipleChoiceMapping({ numChoices: 5, randomOrder: true }), eqMapping: generateMultipleChoiceMapping({ numChoices: 10, randomOrder: true, pick: 5, include: [6, 7] }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { p1o, p2o, v1o, v2o } = parameters
	const p1 = p1o.simplify()
	const p2 = p2o.simplify()
	const v1 = v1o
	const v2 = v2o
	const q = new Quantity('0 J/kg')
	const wt = p2.multiply(v2).subtract(p1.multiply(v1)).multiply(-k.number / (k.number - 1)).setUnit('J/kg')
	return { ...parameters, process: 3, eq: 6, k, p1, p2, v1, v2, q, wt }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, { process: gradeMultipleChoice })
		case 2: return gradeFields(data, { eq: gradeMultipleChoice })
		case 3: return gradeFields(data, { k: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015 } }) })
		case 4:
			switch (substep) {
				case 1: return gradeFields(data, {
					v1: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
					v2: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
				})
				case 2: return gradeFields(data, {
					p1: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
					p2: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 }, unit: { checkSize: true } }),
				})
			}
		default: return gradeFields(data, { q: gradeEnergyQuantity, wt: gradeEnergyQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
