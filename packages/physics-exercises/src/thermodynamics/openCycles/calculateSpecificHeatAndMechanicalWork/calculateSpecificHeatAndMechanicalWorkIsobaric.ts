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
	...createStepExerciseMetadata(['recognizeProcessTypes', undefined, 'specificHeats', 'calculateWithTemperature', 'calculateWithSpecificQuantities']),
} satisfies StepExerciseMetadata

// Parameters.
const { cp } = gasProperties.air
function generateParameters() {
	const T1o = getRandomQuantity({ min: 150, max: 300, decimals: -1, unit: 'degC' }).setDecimals(0)
	const T2o = getRandomQuantity({ min: 650, max: 800, decimals: -1, unit: 'degC' }).setDecimals(0)
	return { T1o, T2o, processMapping: generateMultipleChoiceMapping({ numChoices: 5, randomOrder: true }), eqMapping: generateMultipleChoiceMapping({ numChoices: 10, randomOrder: true, pick: 5, include: [0, 1] }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { T1o, T2o } = parameters
	const cpSimplified = cp.simplify()
	const T1 = T1o
	const T2 = T2o
	const q = cpSimplified.multiply(T2.subtract(T1)).setUnit('J/kg')
	const wt = new Quantity('0 J/kg')
	return { ...parameters, process: 0, eq: 1, T1, T2, cp: cpSimplified, q, wt }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { process: gradeMultipleChoice })
		case 2: return gradeFields(data, { eq: gradeMultipleChoice })
		case 3: return gradeFields(data, { cp: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02 } }) })
		case 4: return gradeFields(data, {
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } }),
			T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } }),
		})
		default: return gradeFields(data, { q: gradeEnergyQuantity, wt: gradeEnergyQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
