import { useEffect, useEffectEvent } from 'react'

import type { ExerciseAction } from '@step-wise/exercise-definition'

import type { ExerciseAttempt, ExerciseControls } from '../exerciseView/index.ts'
import { useExerciseOperation } from '../session/useExerciseOperation.ts'

type RemoteAction<TAttempt extends ExerciseAttempt> = TAttempt extends ExerciseAttempt<infer TAction extends ExerciseAction> ? TAction : never
type AttemptRequest<TAttempt> = { attempt: TAttempt, signal: AbortSignal }
type RemoteOperation<TInput> = (input: TInput) => void | PromiseLike<void>

export type ConnectedExerciseOperations<TAttempt extends ExerciseAttempt> = {
	attempt: TAttempt | null | undefined
	onStartNewExercise?: RemoteOperation<AttemptRequest<TAttempt | null>>
	onSubmitAction?: RemoteOperation<AttemptRequest<TAttempt> & { action: RemoteAction<TAttempt> }>
	onCancelAction?: RemoteOperation<AttemptRequest<TAttempt>>
	onResolveEvent?: RemoteOperation<AttemptRequest<TAttempt>>
}

// The hook that sets up the controls for a connected exercise session, based on the given operations and the current exercise attempt.
export function useConnectedExerciseSession<TAttempt extends ExerciseAttempt>({ attempt, onStartNewExercise, onSubmitAction, onCancelAction, onResolveEvent }: ConnectedExerciseOperations<TAttempt>, hasExercises: boolean) {
	// Set up the operation runner.
	const { run, pendingOperation, operationError } = useExerciseOperation()

	// Set up the handler to start a new exercise attempt, if possible.
	const startNewExercise = hasExercises && attempt !== undefined && onStartNewExercise ? () => run('startNewExercise', signal => onStartNewExercise({ attempt, signal })) : undefined

	// Start a new exercise attempt when the session is first created, if possible.
	const startInitialAttempt = useEffectEvent(() => { void startNewExercise?.() })
	const shouldStart = attempt === null && startNewExercise !== undefined
	useEffect(() => {
		if (shouldStart) startInitialAttempt()
	}, [shouldStart])

	// Based on the exercise definition, set up the controls for the connected exercise session.
	const controls: ExerciseControls<RemoteAction<TAttempt>> = {
		startNewExercise,
		submitAction: attempt && onSubmitAction ? action => run('submitAction', signal => onSubmitAction({ attempt, action, signal })) : undefined,
		cancelAction: attempt?.mode === 'group' && onCancelAction ? () => run('cancelAction', signal => onCancelAction({ attempt, signal })) : undefined,
		resolveEvent: attempt?.mode === 'group' && onResolveEvent ? () => run('resolveEvent', signal => onResolveEvent({ attempt, signal })) : undefined,
	}

	// Return the controls, the pending operation, and any errors that occur during operations.
	return { controls, pendingOperation, operationError }
}
