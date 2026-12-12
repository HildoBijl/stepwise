import { ExerciseRenderer, type SessionPresentationOptions } from '../exerciseView/index.ts'
import { type LocalExerciseOptions, useLocalExerciseSession } from './useLocalExerciseSession.ts'

export type LocalExerciseSessionProps<TContext = undefined> = LocalExerciseOptions<TContext> & SessionPresentationOptions

export function LocalExerciseSession<TContext>(props: LocalExerciseSessionProps<TContext>) {
	return <LocalSession key={JSON.stringify([props.mode, props.exerciseId])} {...props} />
}

function LocalSession<TContext>({ fallback = null, renderStartError, renderUnavailable, ...options }: LocalExerciseSessionProps<TContext>) {
	// Retrieve all data and controls for the local exercise session.
	const { attempt, controls, startNewExercise, unavailable, pendingOperation, operationError } = useLocalExerciseSession(options)

	// Check for potential issues.
	if (unavailable) return renderUnavailable?.(unavailable) ?? null
	if (!attempt) {
		if (!operationError) return fallback
		if (renderStartError) return renderStartError(operationError.error, startNewExercise)
		throw operationError.error
	}

	// Render the exercise through its component.
	return <ExerciseRenderer
		exercises={options.exercises}
		context={options.context}
		mode={options.mode}
		attempt={attempt}
		controls={controls}
		pendingOperation={pendingOperation}
		operationError={operationError}
		renderUnavailable={renderUnavailable}
	/>
}
