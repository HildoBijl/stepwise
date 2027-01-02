import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	version: 2,
	skill: 'calculateOpenProcessStep',
	...createStepExerciseMetadata(['calculateWithSpecificQuantities', 'gasLaw', 'recognizeProcessTypes', 'poissonsLaw', 'gasLaw']),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs, k } = gasProperties.air
function generateParameters() {
	const p1o = getRandomQuantity({ min: 200, max: 400, unit: 'mbar', decimals: -1 }).setDecimals(0)
	const p2o = p1o.divide(1.8).subtract(getRandomQuantity({ min: 20, max: 40, unit: 'mbar' })).setDecimals(-1).roundToPrecision().setDecimals(0)
	const rho = getRandomQuantity({ min: 0.4, max: 0.65, significantDigits: 2, unit: 'kg/m^3' })
	return { p1o, p2o, rho, processMapping: generateMultipleChoiceMapping({ numChoices: 4, randomOrder: true }) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters, inputDependency }: GetSolutionData<ExerciseParameters>) {
	const { p1o, p2o, rho } = parameters
	const p1 = p1o.simplify()
	const p2 = p2o.simplify()
	const v1 = rho.invert()
	const T1 = p1.multiply(v1).divide(Rs).setUnit('K')
	const v2 = v1.multiply(Math.pow(p1.number / p2.number, 1 / k.number))
	const T2 = p2.multiply(v2).divide(Rs).setUnit('K')
	return { ...parameters, choice: inputDependency === 1 ? 1 : 0, process: 3, Rs, k, rho, p1, p2, v1, v2, T1, T2, v2Final: v2, T2Final: T2, v1Final: v1 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, number>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { v1: gradeCalculatedQuantity })
		case 2: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			v1Final: gradeCalculatedQuantity,
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
		})
		case 3: return gradeFields(data, { process: gradeMultipleChoice })
		case 4: return data.input.choice === 1
			? gradeFields(data, {
				choice: gradeMultipleChoice,
				T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
			})
			: gradeFields(data, { choice: gradeMultipleChoice, v2: gradeCalculatedQuantity })
		case 5: return gradeFields(data, {
			p2: gradeCalculatedQuantity,
			v2Final: gradeCalculatedQuantity,
			T2Final: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
		})
		default: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			v1: gradeCalculatedQuantity,
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
			p2: gradeCalculatedQuantity,
			v2: gradeCalculatedQuantity,
			T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
		})
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution, number>({
	metadata, generateParameters, getSolution, gradeInput,
	updateInputDependency: ({ input, previousInputDependency }) => input.choice === 0 || input.choice === 1 ? input.choice : previousInputDependency,
})
