import { randomInteger } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { type MonoExerciseCallbackData, type MonoExerciseMetadata, buildMonoExercise } from '@step-wise/input-exercises'
import { compareInputs } from '@step-wise/exercise-grading'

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
function checkInput(data: CallbackData['checkInput']) {
	const given = data.input.ans as number
	const expected = data.solution!.ans
	const correct = compareInputs('ans', data)
	return {
		correct,
		report: {
			ans: {
				correct,
				compare: given < expected ? -1 : given > expected ? 1 : 0,
			},
		},
	}
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({
	metadata,
	generateParameters,
	getSolution,
	checkInput,
})
