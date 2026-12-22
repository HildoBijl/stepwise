import { sample } from '@step-wise/js-utils'
import { type ExerciseMode, resolveExerciseMetadata } from '@step-wise/exercise-definition'

import { type ExerciseId, type ExerciseCollection, getExercisesSupportingMode } from './exerciseCollection.ts'

// Randomly select an exercise from the collection without taking anything into account.
export function selectRandomExercise(exercises: ExerciseCollection, mode: ExerciseMode): ExerciseId {
	const exercisesForMode = getExercisesSupportingMode(exercises, mode)
	const weights = Object.values(exercisesForMode).map(exercise => resolveExerciseMetadata(exercise.metadata).weight)
	return sample(Object.keys(exercisesForMode), { weights })
}
