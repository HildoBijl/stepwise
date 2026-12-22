import { randomInteger, shuffle } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { type StepExerciseCallbackData, type StepExerciseMetadata, buildStepExercise, createStepExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger, gradeMultipleChoice } from '@step-wise/fundamental-grading'

// Metadata.
const metadata = {
	skill: 'summationAndMultiplication',
	...createStepExerciseMetadata([undefined, ['multiplication', 'multiplication'], 'summation']),
	weight: 2, // This exercise has more variation so can count as two separate copies of this exercise.
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = { a: number, b: number, c: number, d: number, mapping: number[] }
function generateParameters({ example }: GenerateExerciseParametersInput): ExerciseParameters {
	return {
		a: randomInteger(2, example ? 6 : 10),
		b: randomInteger(2, example ? 6 : 10),
		c: randomInteger(2, example ? 6 : 10),
		d: randomInteger(2, example ? 6 : 10),
		mapping: shuffle([0, 1]),
	}
}

// Solution.
type ExerciseSolution = { order: number, ab: number, cd: number, ans: number }
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { a, b, c, d } }: CallbackData['getSolution']): ExerciseSolution {
	const ab = a * b
	const cd = c * d
	return { order: 1, ab, cd, ans: ab + cd }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1: return gradeFields(data, { order: gradeMultipleChoice })
		case 2: return gradeFields(data, substep === 1 ? { ab: gradeInteger } : { cd: gradeInteger })
		default: return gradeFields(data, { ans: gradeInteger })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
