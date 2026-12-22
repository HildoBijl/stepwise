import { sample } from '@step-wise/js-utils'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import { c, g, R, e, k, G } from '@step-wise/physics-data'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'lookUpConstant' } satisfies MonoExerciseMetadata

// Parameters.
const constants = { c, g, R, e, k, G }
type ConstantName = keyof typeof constants
const exampleConstantNames: ConstantName[] = ['c', 'g', 'R']
const constantNames: ConstantName[] = [...exampleConstantNames, 'e', 'k', 'G']
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return { constant: sample(example ? exampleConstantNames : constantNames) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { constant } }: GetSolutionData<ExerciseParameters>) {
	return { ans: constants[constant] }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.0001 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
