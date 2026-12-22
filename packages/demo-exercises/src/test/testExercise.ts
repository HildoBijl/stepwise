import { randomInteger } from '@step-wise/js-utils'
import { type MonoExerciseCallbackData, type MonoExerciseMetadata, buildMonoExercise } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'

// Metadata.
const metadata = { skill: 'test' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { x: number }
function generateParameters() {
	return { x: randomInteger(-100, 100) }
}

// Solution.
type ExerciseSolution = { ans: number }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { x } }: CallbackData['getSolution']): ExerciseSolution {
	return { ans: x }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, { ans: gradeInteger })
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
