import { type ExerciseAttempt, type ExerciseCollection, type ExerciseGroup, type SessionPresentationOptions, ExerciseRenderer } from '../exerciseView/index.ts'
import { type ConnectedExerciseOperations, useConnectedExerciseSession } from './useConnectedExerciseSession.ts'

export type ConnectedExerciseSessionProps<TAttempt extends ExerciseAttempt = ExerciseAttempt, TContext = undefined> = ConnectedExerciseOperations<TAttempt> & SessionPresentationOptions & {
	exercises: ExerciseCollection<TContext>
	context: TContext
	participantId?: string
	group?: ExerciseGroup
}

// The component that renders a connected exercise session, based on the given operations and the current exercise attempt.
export function ConnectedExerciseSession<TAttempt extends ExerciseAttempt, TContext>(props: ConnectedExerciseSessionProps<TAttempt, TContext>) {
	const { attempt, participantId } = props
	const key = attempt ? JSON.stringify([attempt.exerciseId, attempt.id, attempt.mode === 'group' ? participantId : undefined]) : attempt === null ? 'new' : 'loading'
	return <ConnectedSession key={key} {...props} />
}

function ConnectedSession<TAttempt extends ExerciseAttempt, TContext>({ exercises, context, participantId, group, fallback = null, renderStartError, renderUnavailable, ...options }: ConnectedExerciseSessionProps<TAttempt, TContext>) {
	// Retrieve all data and controls for the connected exercise session.
	const { attempt } = options
	const { controls, pendingOperation, operationError } = useConnectedExerciseSession(options, exercises.length > 0)

	// Check for potential issues.
	if (exercises.length === 0) return renderUnavailable?.({ reason: 'emptyCollection' }) ?? null
	if (attempt === undefined) return fallback
	if (attempt === null) {
		if (!controls.startNewExercise) return renderUnavailable?.({ reason: 'noAttempt' }) ?? null
		if (!operationError) return fallback
		if (renderStartError) return renderStartError(operationError.error, controls.startNewExercise)
		throw operationError.error
	}

	// Render the exercise through its component.
	return <ExerciseRenderer
		exercises={exercises}
		context={context}
		participantId={attempt.mode === 'group' ? participantId : undefined}
		group={attempt.mode === 'group' ? group : undefined}
		mode="practice"
		attempt={attempt}
		controls={controls}
		pendingOperation={pendingOperation}
		operationError={operationError}
		renderUnavailable={renderUnavailable}
	/>
}
