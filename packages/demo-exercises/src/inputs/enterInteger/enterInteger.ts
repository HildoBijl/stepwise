import { randomInteger } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { type MonoExerciseCallbackData, type MonoExerciseMetadata, buildMonoExercise } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'

// Metadata.
const metadata = {
	skill: 'enterInteger',
} satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { x: number }
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const limit = example ? 20 : 100
	return { x: randomInteger(-limit, limit) }
}

// Solution.
type ExerciseSolution = { ans: number }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { x } }: CallbackData['getSolution']) {
	return { ans: x }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, { ans: gradeInteger })
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
