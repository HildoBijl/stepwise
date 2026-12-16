import { useEffect } from 'react'
import { Alert, Button } from '@mui/material'

import { type ExerciseCollection, ConnectedExerciseSession } from '@step-wise/exercise-manager'
import { Translation } from '@step-wise/i18n'
import type { SkillId } from '@step-wise/module-tree-definition'
import { useSessionStorageState } from '@step-wise/react-utils'

import { useActiveGroup, useCancelGroupAction, useGroupExercise, useLatestGroupExercise, useResolveGroupEvent, useStartGroupExercise, useSubmitGroupAction, useUserId } from 'api'
import { ErrorNote } from 'ui/components'

import { ExerciseDataLoading, GeneratingExercise, ManagedExercise, renderExerciseStartError, renderExerciseUnavailable } from '../containers/ManagedExercise.tsx'
import { canResolveGroupEvent } from '../util/groupReadiness.ts'

export function ExercisePageForGroup({ skillId }: { skillId: SkillId }) {
	return <ManagedExercise skillId={skillId} kind="practice">
		{exercises => <GroupPractice skillId={skillId} exercises={exercises} />}
	</ManagedExercise>
}

function GroupPractice({ skillId, exercises }: { skillId: SkillId, exercises: ExerciseCollection<undefined> }) {
	const group = useActiveGroup()
	const participantId = useUserId()
	if (!group || !participantId) return <ExerciseDataLoading />
	return <ActiveGroupPractice key={group.code} {...{ group, participantId, skillId, exercises }} />
}

function ActiveGroupPractice({ group, participantId, skillId, exercises }: {
	group: NonNullable<ReturnType<typeof useActiveGroup>>
	participantId: string
	skillId: SkillId
	exercises: ExerciseCollection<undefined>
}) {
	const storageKey = `step-wise:displayed-group-exercise:${group.code}:${skillId}`
	const [displayedExerciseId, setDisplayedExerciseId] = useSessionStorageState(storageKey, undefined, { parse: value => typeof value === 'string' ? value : undefined })
	const { exercise: latest, loading: latestLoading, error: latestError } = useLatestGroupExercise(group.code, skillId)
	const loadStored = displayedExerciseId !== undefined && displayedExerciseId !== latest?.id
	const { exercise: stored, loading: storedLoading, error: storedError } = useGroupExercise(loadStored ? displayedExerciseId : undefined)
	const storedAttempt = loadStored && stored?.id === displayedExerciseId ? stored : undefined
	const waitingForStored = loadStored && !storedAttempt && storedLoading
	const attempt = storedAttempt ?? (waitingForStored ? undefined : latest) ?? (waitingForStored || latestLoading ? undefined : null)

	const [startExercise] = useStartGroupExercise(group.code, skillId)
	const [submitAction] = useSubmitGroupAction()
	const [cancelAction] = useCancelGroupAction()
	const [resolveEvent] = useResolveGroupEvent()

	useEffect(() => {
		if (!latest || displayedExerciseId === latest.id || storedAttempt || waitingForStored) return
		setDisplayedExerciseId(latest.id)
	}, [latest, displayedExerciseId, storedAttempt, waitingForStored, setDisplayedExerciseId])

	const error = latestError ?? (!latest && loadStored ? storedError : undefined)
	if (error) return <ErrorNote error={error} />

	return <>
		{latest && attempt && latest.id !== attempt.id && <Alert severity="warning" sx={{ mb: 2 }}
			action={<Button color="inherit" size="small" onClick={() => setDisplayedExerciseId(latest.id)}>
				<Translation folder={['eduTools']} catalog="exercises" group={['groupExercise', 'buttons']} id="newGroupExercise">Open latest exercise</Translation>
			</Button>}
		>
			<Translation folder={['eduTools']} catalog="exercises" group={['groupExercise', 'status']} id="newGroupExercise">Another group member has started a newer exercise.</Translation>
		</Alert>}
		<ConnectedExerciseSession
			exercises={exercises}
			context={undefined}
			attempt={attempt}
			participantId={participantId}
			group={{
				members: group.members.map(member => ({ userId: member.userId, name: member.name ?? member.userId, active: member.active })),
				canResolveEvent: attempt ? canResolveGroupEvent(group, attempt.history) : false,
			}}
			fallback={attempt === undefined ? <ExerciseDataLoading /> : <GeneratingExercise />}
			renderUnavailable={renderExerciseUnavailable}
			renderStartError={renderExerciseStartError}
			onStartNewExercise={async ({ signal }) => {
				const id = await startExercise()
				signal.throwIfAborted()
				setDisplayedExerciseId(id)
			}}
			onSubmitAction={({ attempt, action }) => submitAction(attempt.id, attempt.eventIndex, action)}
			onCancelAction={({ attempt }) => cancelAction(attempt.id, attempt.eventIndex)}
			onResolveEvent={({ attempt }) => resolveEvent(attempt.id, attempt.eventIndex)}
		/>
	</>
}
