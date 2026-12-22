import type { SkillId } from '@step-wise/skill-setup'
import type { SkillLevelSet } from '@step-wise/skill-tracking'
import { type ExerciseCollection, type ExerciseInstance, createExerciseInstance } from '@step-wise/exercise-bundling'

import type { PreviousExercise } from './types.ts'
import { selectSkillBasedExercise } from './selectExercise.ts'

// Get a new exercise based on skill data.
export function generateSkillBasedExerciseInstance(exercises: ExerciseCollection, loadSkillLevelSet: (skillIds: SkillId[]) => Promise<SkillLevelSet>, previousExercises?: PreviousExercise[]): Promise<ExerciseInstance>
export function generateSkillBasedExerciseInstance<TContext>(exercises: ExerciseCollection, loadSkillLevelSet: (skillIds: SkillId[]) => Promise<SkillLevelSet>, previousExercises: PreviousExercise[], context: TContext): Promise<ExerciseInstance>
export async function generateSkillBasedExerciseInstance(exercises: ExerciseCollection, loadSkillLevelSet: (skillIds: SkillId[]) => Promise<SkillLevelSet>, previousExercises: PreviousExercise[] = [], context: unknown = undefined): Promise<ExerciseInstance> {
	const exerciseId = await selectSkillBasedExercise(exercises, loadSkillLevelSet, previousExercises)
	return createExerciseInstance(exerciseId, exercises[exerciseId], 'solo', false, context)
}
