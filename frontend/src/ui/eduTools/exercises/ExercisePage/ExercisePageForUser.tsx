import { type ExerciseCollection, ConnectedExerciseSession } from '@step-wise/exercise-manager'
import type { SkillId } from '@step-wise/module-tree-definition'

import { useSkill, useStartExercise, useSubmitExerciseAction } from 'api'
import { ErrorNote } from 'ui/components'

import { ExerciseDataLoading, GeneratingExercise, ManagedExercise, renderExerciseStartError, renderExerciseUnavailable } from '../containers/ManagedExercise.tsx'

type Props = { skillId: SkillId, onNewExercise?: () => void }

export function ExercisePageForUser({ skillId, onNewExercise }: Props) {
	return <ManagedExercise skillId={skillId} kind="practice">
		{exercises => <UserPractice skillId={skillId} onNewExercise={onNewExercise} exercises={exercises} />}
	</ManagedExercise>
}

function UserPractice({ skillId, onNewExercise, exercises }: { skillId: SkillId, onNewExercise: (() => void) | undefined, exercises: ExerciseCollection<undefined> }) {
	const { skill, loading, error } = useSkill(skillId)
	const [startExercise] = useStartExercise(skillId)
	const [submitAction] = useSubmitExerciseAction()
	if (error) return <ErrorNote error={error} />

	const attempt = skill?.latestExercise ?? (loading ? undefined : null)
	return <ConnectedExerciseSession
		exercises={exercises}
		context={undefined}
		attempt={attempt}
		fallback={attempt === undefined ? <ExerciseDataLoading /> : <GeneratingExercise />}
		renderUnavailable={renderExerciseUnavailable}
		renderStartError={renderExerciseStartError}
		onStartNewExercise={() => {
			const request = startExercise()
			onNewExercise?.()
			return request
		}}
		onSubmitAction={({ attempt, action }) => submitAction(attempt.id, attempt.eventIndex, action)}
	/>
}
