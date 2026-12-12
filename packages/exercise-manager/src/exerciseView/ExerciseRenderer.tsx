import { getCurrentState } from '@step-wise/exercise-definition'

import { ExerciseContext } from './context.ts'
import type { ExerciseCollection, ExercisePresentationOptions, ExerciseView } from './types.ts'

type ExerciseRendererProps<TContext> = ExercisePresentationOptions & Omit<ExerciseView<any, any, any, any, TContext>, 'definition' | 'state'> & {
	exercises: ExerciseCollection<TContext>
}

// Render an exercise through its component, or render a fallback if the exercise is unavailable.
export function ExerciseRenderer<TContext>({ exercises, renderUnavailable, ...session }: ExerciseRendererProps<TContext>) {
	// Abort on no exercises.
	if (exercises.length === 0) return renderUnavailable?.({ reason: 'emptyCollection' }) ?? null

	// Abort when no exercise matches the attempt.
	const { attempt } = session
	const registration = exercises.find(exercise => exercise.exerciseId === attempt.exerciseId)
	if (!registration) return renderUnavailable?.({ reason: 'missingRegistration', exerciseId: attempt.exerciseId }) ?? null

	// Render the exercise through its component, with the exercise data in the context.
	const { component: Component, definition } = registration
	const view = { ...session, definition, state: getCurrentState(attempt) }
	return <ExerciseContext key={JSON.stringify([attempt.exerciseId, attempt.id])} value={view}>
		<Component {...view} />
	</ExerciseContext>
}
