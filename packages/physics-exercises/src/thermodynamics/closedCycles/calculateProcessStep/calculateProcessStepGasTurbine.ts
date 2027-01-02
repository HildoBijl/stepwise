import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCycleQuantity } from '../../grading.ts'

// Metadata.
const metadata = {
	version: 2,
	skill: 'calculateProcessStep',
	...createStepExerciseMetadata(['gasLaw', 'recognizeProcessTypes', 'poissonsLaw', 'gasLaw']),
} satisfies StepExerciseMetadata

// Parameters.
const { k, Rs } = gasProperties.air
function generateParameters() {
	const m = getRandomQuantity({ min: 500, max: 3000, significantDigits: 2, unit: 'kg' })
	const T1 = getRandomQuantity({ min: 900, max: 1200, decimals: -1, unit: 'K' })
	const p1 = getRandomQuantity({ min: 7, max: 11, decimals: 1, unit: 'bar' })
	const p2 = new Quantity('1.0 bar')
	return { m, T1, p1, p2, processMapping: generateMultipleChoiceMapping({ numChoices: 4, randomOrder: true }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters, inputDependency }: GetSolutionData<ExerciseParameters>) {
	const { m, T1, p1, p2 } = parameters
	const p1s = p1.simplify()
	const p2s = p2.simplify()
	const V1 = m.multiply(Rs).multiply(T1).divide(p1).setUnit('m^3')
	const V2 = V1.multiply(Math.pow(p1.number / p2.number, 1 / k.number))
	const T2 = p2.multiply(V2).divide(m.multiply(Rs)).setUnit('K')
	return { ...parameters, choice: inputDependency === 1 ? 1 : 0, process: 3, m, T1, p1, p2, k, Rs, p1s, V1, p2s, V2, T2, V2Final: V2, T2Final: T2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, number>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { p1: gradeCycleQuantity, V1: gradeCycleQuantity, T1: gradeCycleQuantity })
		case 2: return gradeFields(data, { process: gradeMultipleChoice })
		case 3: return data.input.choice === 1 ? gradeFields(data, { choice: gradeMultipleChoice, T2: gradeCycleQuantity }) : gradeFields(data, { choice: gradeMultipleChoice, V2: gradeCycleQuantity })
		case 4: return gradeFields(data, { p2: gradeCycleQuantity, V2Final: gradeCycleQuantity, T2Final: gradeCycleQuantity })
		default: return gradeFields(data, {
			p1: gradeCycleQuantity,
			V1: gradeCycleQuantity,
			T1: gradeCycleQuantity,
			p2: gradeCycleQuantity,
			V2: gradeCycleQuantity,
			T2: gradeCycleQuantity,
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution, number>({
	metadata, generateParameters, getSolution, gradeInput,
	updateInputDependency: ({ input, previousInputDependency }) => input.choice === 0 || input.choice === 1 ? input.choice : previousInputDependency,
})
