import { randomInteger } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { type GetSolutionData, type MonoExerciseCallbackData, type MonoExerciseMetadata, buildMonoExercise } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'

// Metadata.
const metadata = {
	skill: 'enterInteger',
} satisfies MonoExerciseMetadata

// Parameters.
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const limit = example ? 20 : 100
	return { x: randomInteger(-limit, limit) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { x } }: GetSolutionData<ExerciseParameters>) {
	return { ans: x }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, { ans: gradeInteger })
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
