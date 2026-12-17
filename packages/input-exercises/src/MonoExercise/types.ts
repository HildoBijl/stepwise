import type { Awaitable } from '@step-wise/js-utils'
import type { ExerciseMode, GroupExerciseHistory, SoloExerciseHistory } from '@step-wise/exercise-definition'

import type { InputExerciseMetadata, InputExerciseAction, InputExerciseParameters, GradeInputData, GradeInputResult, InputDependency, InputExercise, InputExerciseSpec, InputExerciseSolution } from '../InputExercise/index.ts'
import type { GroupInputExerciseReport, InputExerciseReport } from '../report/index.ts'
import type { InputExerciseAttemptState, InputExerciseDependencyState } from '../support/reducer.ts'

export type MonoExerciseMetadata = InputExerciseMetadata

// Update the state to only allow specific values.
export type MonoExerciseState = InputExerciseAttemptState & InputExerciseDependencyState & Partial<{ solved: true, givenUp: true, done: true }>
export type MonoExerciseHistoryByMode = {
	solo: SoloExerciseHistory<InputExerciseAction, MonoExerciseState, InputExerciseReport>
	group: GroupExerciseHistory<InputExerciseAction, MonoExerciseState, GroupInputExerciseReport>
}
export type MonoExerciseHistory = MonoExerciseHistoryByMode[ExerciseMode]

// Input checking: verify whether the given input solves the exercise.
export type MonoExerciseGradeInput<TParameters extends InputExerciseParameters = InputExerciseParameters, TInputDependency = InputDependency, TSolution extends InputExerciseSolution = InputExerciseSolution, TContext = undefined> = (data: GradeInputData<MonoExerciseMetadata, TParameters, TInputDependency, TSolution, TContext>) => Awaitable<GradeInputResult>

// Author-facing definition before the mode-specific reducers are added.
export type MonoExerciseSpec<TParameters extends InputExerciseParameters = InputExerciseParameters, TSolution extends InputExerciseSolution = InputExerciseSolution, TInputDependency = InputDependency, TContext = undefined> = InputExerciseSpec<MonoExerciseMetadata, TParameters, TSolution, TInputDependency, TContext> & { gradeInput: MonoExerciseGradeInput<TParameters, TInputDependency, TSolution, TContext> }

export type WithMonoExerciseSolution<T extends { getSolution?: unknown }> = T & Required<Pick<T, 'getSolution'>>
export type WithoutMonoExerciseSolution<T> = T & { getSolution?: undefined }

// Types for exercise functions within the exercise definition file.
type MonoExerciseCallback = 'generateParameters' | 'getStaticSolution' | 'getSolution' | 'updateInputDependency' | 'gradeInput'
export type MonoExerciseCallbackData<TParameters extends InputExerciseParameters = InputExerciseParameters, TSolution extends InputExerciseSolution = InputExerciseSolution, TInputDependency = InputDependency, TContext = undefined> = {
	[Callback in MonoExerciseCallback]: Parameters<NonNullable<MonoExerciseSpec<TParameters, TSolution, TInputDependency, TContext>[Callback]>>[0]
}

// Runtime exercise after the mode-specific reducers are added.
export type MonoExercise<TParameters extends InputExerciseParameters = InputExerciseParameters, TSolution extends InputExerciseSolution = InputExerciseSolution, TInputDependency = InputDependency, TContext = undefined> = InputExercise<MonoExerciseMetadata, InputExerciseAction, MonoExerciseState, TParameters, TSolution, TInputDependency, TContext> & Omit<MonoExerciseSpec<TParameters, TSolution, TInputDependency, TContext>, 'generateParameters' | 'valueTypes'> & { type: 'mono' }
