import { type ExerciseAttempt, type ExerciseCollection, type ExercisePresentationOptions, ExerciseRenderer } from '../exerciseView/index.ts'

export type ExerciseInspectionProps<TContext = undefined> = ExercisePresentationOptions & {
	exercises: ExerciseCollection<TContext>
	context: TContext
	participantId?: string
	attempt: ExerciseAttempt
	historyIndex?: number
}

// The component that renders an exercise attempt in inspection mode, based on the given exercise collection and the current exercise attempt.
export function ExerciseInspection<TContext>({ exercises, context, participantId, attempt, historyIndex, renderUnavailable }: ExerciseInspectionProps<TContext>) {
	return <ExerciseRenderer
		exercises={exercises}
		context={context}
		participantId={attempt.mode === 'group' ? participantId : undefined}
		mode="inspection"
		attempt={getInspectedAttempt(attempt, historyIndex)}
		controls={{}}
		pendingOperation={undefined}
		operationError={undefined}
		renderUnavailable={renderUnavailable}
	/>
}

// Get the exercise attempt to be inspected, based on the given history index.
function getInspectedAttempt(attempt: ExerciseAttempt, historyIndex?: number): ExerciseAttempt {
	if (historyIndex === undefined || historyIndex >= attempt.history.length - 1) return attempt
	const length = Math.max(0, historyIndex + 1)
	if (attempt.mode === 'solo') return { ...attempt, history: attempt.history.slice(0, length) }
	return { ...attempt, history: attempt.history.slice(0, length) }
}
