import type { ComponentType, ReactNode } from 'react'

import type { BaseExerciseInstance, Exercise, ExerciseAction, ExerciseMetadata, ExerciseParameters, ExerciseReport, ExerciseState, StateOverrideAction } from '@step-wise/exercise-definition'

/*
 * Exercise definition: registrations and collections.
 */

// An exercise has logic (its definition) and rendering (its component). The registration couples these.
export type ExerciseRegistration<TAction extends ExerciseAction = ExerciseAction, TState extends ExerciseState = ExerciseState, TParameters extends ExerciseParameters = ExerciseParameters, TReport extends ExerciseReport = ExerciseReport, TContext = undefined> = {
	exerciseId: string
	definition: Exercise<ExerciseMetadata, TAction, TState, TParameters, TReport, TReport, TContext>
	component: ComponentType<ExerciseView<TAction, TState, TParameters, TReport, TContext>>
}

// A collection is a set of exercise registrations. Each registration pairs its own typed definition with the renderer that understands it.
export type ExerciseCollection<TContext = unknown> = readonly ExerciseRegistration<any, any, any, any, TContext>[]

/*
 * Exercise generation: instances and attempts.
 */

// Rendering an exercise gives an instance, and coupled with its metadata it's an exercise attempt.
export type ExerciseAttempt<TAction extends ExerciseAction = ExerciseAction, TState extends ExerciseState = ExerciseState, TParameters extends ExerciseParameters = ExerciseParameters, TReport extends ExerciseReport = ExerciseReport> = BaseExerciseInstance<TAction, TState, TParameters, TReport> & {
	id: string | number
	exerciseId: string
	exerciseVersion?: number
}

/*
 * Exercise controls and views.
 */

// Retain a prefix of local history and optionally submit from the overridden state in one operation.
export type StateOverrideOptions<TAction extends ExerciseAction = ExerciseAction> = {
	retainHistory?: number
	action?: TAction
}

// The operations that can be performed on an exercise, and the errors that can occur during those operations.
export type ExerciseControls<TAction extends ExerciseAction = ExerciseAction, TState extends ExerciseState = ExerciseState> = {
	submitAction?: (action: TAction) => Promise<boolean>
	startNewExercise?: () => Promise<boolean>
	overrideState?: (state: TState, options?: StateOverrideOptions<TAction>) => Promise<boolean>
	cancelAction?: () => Promise<boolean>
	resolveEvent?: () => Promise<boolean>
}
export type ExerciseOperation = 'startNewExercise' | 'overrideState' | 'submitAction' | 'cancelAction' | 'resolveEvent'
export type ExerciseOperationError = { operation: ExerciseOperation, error: Error }

// The modes in which exercises can be displayed.
export type ExerciseViewMode = 'practice' | 'demo' | 'example' | 'inspection'

export type ExerciseGroup = {
	members: readonly { userId: string, name: string, active: boolean }[]
	canResolveEvent: boolean
}

// All data needed to render an exercise through its component.
export type ExerciseView<TAction extends ExerciseAction = ExerciseAction, TState extends ExerciseState = ExerciseState, TParameters extends ExerciseParameters = ExerciseParameters, TReport extends ExerciseReport = ExerciseReport, TContext = unknown> = {
	mode: ExerciseViewMode
	definition: Exercise<ExerciseMetadata, TAction, TState, TParameters, TReport, TReport, TContext>
	context: TContext
	participantId?: string
	group?: ExerciseGroup
	attempt: ExerciseAttempt<TAction, TState, TParameters, TReport> | (ExerciseAttempt<TAction | StateOverrideAction, TState, TParameters, TReport> & { mode: 'solo' })
	state: TState
	pendingOperation: ExerciseOperation | undefined
	operationError: ExerciseOperationError | undefined
	controls: ExerciseControls<TAction, TState>
}

/*
 * Error handling.
 */

// The reasons why an exercise may be unavailable.
export type ExerciseUnavailable = { reason: 'emptyCollection' | 'noLocalExercises' | 'noAttempt' } | { reason: 'missingRegistration' | 'unsupportedLocalExercise', exerciseId: string }

// The options for rendering an exercise or a session, including how to handle unavailable exercises and errors.
export type ExercisePresentationOptions = {
	renderUnavailable?: (unavailable: ExerciseUnavailable) => ReactNode
}

// The options for rendering a session, including how to handle unavailable exercises and errors.
export type SessionPresentationOptions = ExercisePresentationOptions & {
	fallback?: ReactNode
	renderStartError?: (error: Error, retry: () => Promise<boolean>) => ReactNode
}
