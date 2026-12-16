import { ExerciseInspection } from '@step-wise/exercise-manager'

import { ManagedExercise, renderExerciseUnavailable } from '../../exercises/containers/ManagedExercise.tsx'

export function CurrentExercise({ skillId, exercise, submissionIndex, participantId }) {
	return <ManagedExercise skillId={skillId} kind="all">
		{exercises => <ExerciseInspection exercises={exercises} context={undefined} attempt={exercise} historyIndex={submissionIndex} participantId={participantId} renderUnavailable={renderExerciseUnavailable} />}
	</ManagedExercise>
}
