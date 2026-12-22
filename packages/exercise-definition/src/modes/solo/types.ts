import type { ExerciseParameters, ExerciseAction, ExerciseState, SoloExerciseReport } from '../../types.ts'

// A local history checkpoint created when an exercise state is overridden.
export type StateOverrideAction = { type: 'overrideState' }

export type SoloExerciseEvent<TAction extends ExerciseAction = ExerciseAction, TState extends ExerciseState = ExerciseState, TReport extends SoloExerciseReport = SoloExerciseReport> = {
	action: TAction
	state: TState
	report?: TReport
}

export type SoloExerciseHistory<TAction extends ExerciseAction = ExerciseAction, TState extends ExerciseState = ExerciseState, TReport extends SoloExerciseReport = SoloExerciseReport> = readonly SoloExerciseEvent<TAction, TState, TReport>[]

export type SoloExerciseInstance<TAction extends ExerciseAction = ExerciseAction, TState extends ExerciseState = ExerciseState, TParameters extends ExerciseParameters = ExerciseParameters, TReport extends SoloExerciseReport = SoloExerciseReport> = {
	mode: 'solo'
	parameters: TParameters
	initialState: TState
	history: SoloExerciseHistory<TAction, TState, TReport>
}
