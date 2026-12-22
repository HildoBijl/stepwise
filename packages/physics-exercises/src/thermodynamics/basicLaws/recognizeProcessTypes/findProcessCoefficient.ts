import { randomInteger } from '@step-wise/js-utils'
import { generateMultipleChoiceMapping } from '@step-wise/value-types'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = {
	skill: 'recognizeProcessTypes',
} satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { type: number, mapping: number[] }
function generateParameters(): ExerciseParameters {
	const numChoices = 5
	const type = randomInteger(0, numChoices - 1)
	return {
		type,
		mapping: generateMultipleChoiceMapping({ numChoices, pick: 4, include: type, randomOrder: true }),
	}
}

// Solution.
type ExerciseSolution = { ans: number }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { type } }: CallbackData['getSolution']) {
	return { ans: type }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, { ans: gradeMultipleChoice })
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
