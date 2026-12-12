import { createContext, useContext } from 'react'

import type { ExerciseAction, ExerciseParameters, ExerciseReport, ExerciseState } from '@step-wise/exercise-definition'

import type { ExerciseView } from './types.ts'

export const ExerciseContext = createContext<unknown>(undefined)

// The hook that loads in all exercise data from the context.
export function useExercise<TAction extends ExerciseAction = ExerciseAction, TState extends ExerciseState = ExerciseState, TParameters extends ExerciseParameters = ExerciseParameters, TReport extends ExerciseReport = ExerciseReport, TContext = unknown>(): ExerciseView<TAction, TState, TParameters, TReport, TContext> {
	const exercise = useContext(ExerciseContext)
	if (exercise === undefined) throw new Error('useExercise must be used within an exercise session.')
	return exercise as ExerciseView<TAction, TState, TParameters, TReport, TContext>
}
