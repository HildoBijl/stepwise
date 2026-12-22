import { sample } from '@step-wise/js-utils'
import { gasProperties } from '@step-wise/physics-data'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'specificHeats' } satisfies MonoExerciseMetadata

// Parameters.
const media = ['air', 'argon', 'carbonMonoxide', 'helium', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
function generateParameters() {
	return { medium: sample(media) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { medium } }: GetSolutionData<ExerciseParameters>) {
	return gasProperties[medium]
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		cv: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02 } }),
		cp: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
