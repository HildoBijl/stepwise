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
	...createStepExerciseMetadata(['gasLaw', 'poissonsLaw', 'gasLaw']),
} satisfies StepExerciseMetadata

// Parameters.
const { Rs, k } = gasProperties.air
function generateParameters() {
	const p1o = getRandomQuantity({ min: 1, max: 3, unit: 'bar', significantDigits: 2 })
	const p2o = getRandomQuantity({ min: 8, max: 16, unit: 'bar', significantDigits: 2 })
	const T1o = getRandomQuantity({ min: 10, max: 25, significantDigits: 2, unit: 'degC' })
	const n = getRandomQuantity({ min: 1.2, max: k.number, significantDigits: 3, unit: '' })
	return { p1o, p2o, T1o, n }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters, inputDependency }: GetSolutionData<ExerciseParameters>) {
	const { p1o, p2o, T1o, n } = parameters
	const p1 = p1o.simplify()
	const p2 = p2o.simplify()
	const T1 = T1o.simplify()
	const v1 = Rs.multiply(T1).divide(p1).setUnit('m^3/kg')
	const v2 = v1.multiply(Math.pow(p1.number / p2.number, 1 / n.number))
	const T2 = p2.multiply(v2).divide(Rs).setUnit('K')
	return { ...parameters, choice: inputDependency === 1 ? 1 : 0, Rs, n, p1, p2, v1, v2, T1, T2, v2Final: v2, T2Final: T2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution, number>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, {
			p1: gradeCalculatedQuantity,
			v1: gradeCalculatedQuantity,
			T1: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
		})
		case 2: return data.input.choice === 1
			? gradeFields(data, {
				choice: gradeMultipleChoice,
				T2: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
			})
			: gradeFields(data, { choice: gradeMultipleChoice, v2: gradeCalculatedQuantity })
		case 3: return gradeFields(data, {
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
