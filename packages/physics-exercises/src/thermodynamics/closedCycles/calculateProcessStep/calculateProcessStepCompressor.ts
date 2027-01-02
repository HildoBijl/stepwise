import { sample } from '@step-wise/js-utils'
import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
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
const gases = ['methane', 'helium', 'hydrogen'] as const
function generateParameters() {
	const gas = sample(gases)
	const p1 = getRandomQuantity({ min: 2, max: 8, unit: 'bar' })
	const V1 = getRandomQuantity({ min: 10, max: 30, decimals: 0, unit: 'l' })
	const T1 = getRandomQuantity({ min: 5, max: 25, decimals: 0, unit: 'degC' })
	const p2 = getRandomQuantity({ min: 15, max: 40, unit: 'bar' })

	const { k, Rs } = gasProperties[gas]
	const m = p1.simplify().multiply(V1.simplify()).divide(Rs.multiply(T1.simplify())).setUnit('g').roundToPrecision()
	const V2 = V1.multiply(Math.pow(p1.number / p2.number, 1 / k.number)).roundToPrecision()

	return { gas, m, T1, V1, V2, processMapping: generateMultipleChoiceMapping({ numChoices: 4, randomOrder: true }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters, inputDependency }: GetSolutionData<ExerciseParameters>) {
	const { gas, m, T1, V1, V2 } = parameters
	const { k, Rs } = gasProperties[gas]
	const ms = m.simplify()
	const T1s = T1.simplify()
	const V1s = V1.simplify()
	const V2s = V2.simplify()
	const p1 = ms.multiply(Rs).multiply(T1s).divide(V1s).setUnit('Pa')
	const p2 = p1.multiply(Math.pow(V1s.number / V2s.number, k.number))
	const T2 = p2.multiply(V2s).divide(ms.multiply(Rs)).setUnit('K')
	return { ...parameters, choice: inputDependency === 1 ? 1 : 0, process: 3, m, T1, V1, V2, k, Rs, ms, p1, V1s, T1s, p2, V2s, T2, p2Final: p2, T2Final: T2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, number>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { p1: gradeCycleQuantity, V1: gradeCycleQuantity, T1: gradeCycleQuantity })
		case 2: return gradeFields(data, { process: gradeMultipleChoice })
		case 3: return data.input.choice === 1 ? gradeFields(data, { choice: gradeMultipleChoice, T2: gradeCycleQuantity }) : gradeFields(data, { choice: gradeMultipleChoice, p2: gradeCycleQuantity })
		case 4: return gradeFields(data, { p2Final: gradeCycleQuantity, V2: gradeCycleQuantity, T2Final: gradeCycleQuantity })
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
