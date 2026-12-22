import { randomInteger } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { type MonoExerciseCallbackData, type MonoExerciseMetadata, buildMonoExercise } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'

// Metadata.
const metadata = { skill: 'multiplication' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { a: number, b: number }
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return {
		a: randomInteger(2, example ? 6 : 10),
		b: randomInteger(2, example ? 6 : 10),
	}
}

// Solution.
type ExerciseSolution = { ans: number }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { a, b } }: CallbackData['getSolution']) {
	return { ans: a * b }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, { ans: gradeInteger })
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
