import { randomInteger, shuffle } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { type GetSolutionData, type StepExerciseCallbackData, type StepExerciseMetadata, buildStepExercise, createStepExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger, gradeMultipleChoice } from '@step-wise/fundamental-grading'

// Metadata.
const metadata = {
	skill: 'summationAndMultiplication',
	...createStepExerciseMetadata([undefined, 'multiplication', 'summation']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return {
		a: randomInteger(2, example ? 6 : 10),
		b: randomInteger(2, example ? 6 : 10),
		c: randomInteger(8, example ? 30 : 100),
		mapping: shuffle([0, 1]),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { a, b, c } }: GetSolutionData<ExerciseParameters>) {
	const ab = a * b
	return { order: 1, ab, ans: ab + c }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { order: gradeMultipleChoice })
		case 2: return gradeFields(data, { ab: gradeInteger })
		default: return gradeFields(data, { ans: gradeInteger })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
