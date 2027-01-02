import { sample } from '@step-wise/js-utils'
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
	skill: 'calculateSpecificHeatAndMechanicalWork',
	...createStepExerciseMetadata(['recognizeProcessTypes', undefined, 'specificGasConstant', 'gasLaw', 'calculateWithTemperature', 'calculateWithSpecificQuantities']),
} satisfies StepExerciseMetadata

// Parameters.
const gases = ['air', 'carbonMonoxide', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
function generateParameters() {
	const gas = sample(gases)
	const To = getRandomQuantity({ min: 6, max: 30, decimals: 0, unit: 'degC' })
	const p1o = getRandomQuantity({ min: 2, max: 9, decimals: 1, unit: 'bar' })
	const p2o = getRandomQuantity({ min: 10, max: 30, decimals: 0, unit: 'bar' })
	return { gas, To, p1o, p2o, processMapping: generateMultipleChoiceMapping({ numChoices: 5, randomOrder: true }), eqMapping: generateMultipleChoiceMapping({ numChoices: 10, randomOrder: true, pick: 5, include: [4, 5] }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { gas, To, p1o, p2o } = parameters
	const { Rs } = gasProperties[gas]
	const T = To.simplify()
	const p1 = p1o
	const p2 = p2o
	const ratio = p1.divide(p2).simplify()
	const q = Rs.multiply(T).multiply(Math.log(ratio.number)).setUnit('J/kg')
	const wt = q
	return { ...parameters, gas, process: 2, eq: 5, Rs, ratio, T, p1, p2, q, wt }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { process: gradeMultipleChoice })
		case 2: return gradeFields(data, { eq: gradeMultipleChoice })
		case 3: return gradeFields(data, { Rs: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.015 } }) })
		case 4: return gradeFields(data, { ratio: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01 } }) })
		case 5: return gradeFields(data, { T: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 }, unit: { target: 'unchanged' } }) })
		default: return gradeFields(data, { q: gradeCycleQuantity, wt: gradeCycleQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
