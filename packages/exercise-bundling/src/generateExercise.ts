import { ensureBoolean } from '@step-wise/js-utils'
import { type AnyExercise, type BaseExerciseInstance, type ExerciseMode, exerciseSupportsMode, resolveExerciseMetadata, resolveExerciseParameters, resolveInitialState } from '@step-wise/exercise-definition'

import type { ExerciseId, ExerciseCollection } from './exerciseCollection.ts'
import { selectRandomExercise } from './selectExercise.ts'

export type ExerciseInstance = BaseExerciseInstance & {
	exerciseId: ExerciseId
	exerciseVersion: number
}

// Get a random exercise.
export function generateRandomExerciseInstance(exercises: ExerciseCollection, mode: ExerciseMode, example?: boolean): Promise<ExerciseInstance>
export function generateRandomExerciseInstance<TContext>(exercises: ExerciseCollection, mode: ExerciseMode, example: boolean, context: TContext): Promise<ExerciseInstance>
export async function generateRandomExerciseInstance(exercises: ExerciseCollection, mode: ExerciseMode, example = false, context: unknown = undefined): Promise<ExerciseInstance> {
	const exerciseId = selectRandomExercise(exercises, mode)
	return createExerciseInstance(exerciseId, exercises[exerciseId], mode, example, context)
}

// Build an exercise instance from an exerciseId.
export async function createExerciseInstance(exerciseId: ExerciseId, exercise: AnyExercise, mode: ExerciseMode, example = false, context: unknown = undefined): Promise<ExerciseInstance> {
	if (!exerciseSupportsMode(exercise, mode)) throw new Error(`Invalid request: cannot create an exercise instance. The exercise does not support the requested mode "${mode}".`)
	const { generateParameters, getInitialState } = exercise
	const parameters = await resolveExerciseParameters(generateParameters, { example: ensureBoolean(example), context })
	return {
		exerciseId,
		exerciseVersion: resolveExerciseMetadata(exercise.metadata).version,
		mode,
		parameters,
		initialState: await resolveInitialState(getInitialState, { parameters, context }),
		history: [],
	}
}
