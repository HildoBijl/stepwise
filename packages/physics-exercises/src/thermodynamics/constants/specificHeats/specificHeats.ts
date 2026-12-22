import { sample } from '@step-wise/js-utils'
import type { Quantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'specificHeats' } satisfies MonoExerciseMetadata

// Parameters.
const media = ['air', 'argon', 'carbonMonoxide', 'helium', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const
type ExerciseParameters = { medium: typeof media[number] }
function generateParameters() {
	return { medium: sample(media) }
}

// Solution.
type ExerciseSolution = { Rs: Quantity, k: Quantity, cv: Quantity, cp: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { medium } }: CallbackData['getSolution']) {
	return gasProperties[medium]
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		cv: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02 } }),
		cp: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.02 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
