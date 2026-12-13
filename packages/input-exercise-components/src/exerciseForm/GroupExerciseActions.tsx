import { type PropsWithChildren, type ReactNode } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'
import { Check, Clear, Search, Send } from '@mui/icons-material'

import type { UserExerciseAction } from '@step-wise/exercise-definition'
import type { ExerciseControls, ExerciseGroup } from '@step-wise/exercise-manager'
import type { InputExerciseAction } from '@step-wise/input-exercises'

import { ExerciseButtonRow, messages } from '../presentation/index.ts'

import { useExerciseFormState } from './useExerciseFormState.ts'

type InputAction = Extract<InputExerciseAction, { type: 'input' }>
type SubmittedInput = UserExerciseAction<InputAction>

export function GroupExerciseActions({ participantId, group, actions, lastAction, adoptedUserId, onAdopt, controls, pending, submitting }: {
	participantId: string
	group?: ExerciseGroup
	actions: readonly UserExerciseAction<InputExerciseAction>[]
	lastAction?: InputExerciseAction
	adoptedUserId?: string
	onAdopt: (userId: string | undefined) => void
	controls: ExerciseControls<InputExerciseAction>
	pending: boolean
	submitting: boolean
}) {
	// Determine the current status of the exercise form.
	const { store, isSubmitting, areInputsEqual, matchesInput } = useExerciseFormState()
	const disabled = pending || isSubmitting
	const ownAction = actions.find(item => item.userId === participantId)?.action
	const sameAsLast = lastAction?.type === 'input' && lastAction.adoptUserHistory === adoptedUserId && matchesInput(lastAction.input)

	// Group matching submissions of different group members together into submission groups.
	const inputs = actions.filter((item): item is SubmittedInput => item.action.type === 'input')
	const submissionGroups: SubmittedInput[][] = []
	for (const item of inputs) {
		const matchingSubmissionGroup = submissionGroups.find(([first]) => first.action.adoptUserHistory === item.action.adoptUserHistory && areInputsEqual(first.action.input, item.action.input))
		if (matchingSubmissionGroup) matchingSubmissionGroup.push(item)
		else submissionGroups.push([item])
	}
	submissionGroups.sort((first, second) => Number(second.some(item => item.userId === participantId)) - Number(first.some(item => item.userId === participantId)))

	// Check the group members.
	const names = new Map(group?.members.map(member => [member.userId, member.name]))
	const voters = actions.filter(item => item.action.type === 'giveUp')
	const activeMembers = group?.members.filter(member => member.active)

	// Determine whether there are missing submissions.
	const missing = activeMembers?.filter(member => !actions.some(action => action.userId === member.userId))
	const canResolve = Boolean(ownAction && group?.canResolveEvent && controls.resolveEvent)
	const allGaveUp = voters.length === actions.length

	// Handler that lets a user see the submission of another user.
	function showSubmission({ action, userId }: SubmittedInput) {
		store.setInputValues(action.input)
		onAdopt(userId === participantId ? undefined : userId)
	}

	// Render the exercise buttons.
	return <>
		{ownAction?.type === 'input' && !(ownAction.adoptUserHistory === adoptedUserId && matchesInput(ownAction.input)) && <Typography color="warning.main">{messages.unequalSolution}</Typography>}

		<ExerciseButtonRow>
			{ownAction?.type !== 'giveUp' && <Button type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled}
				onClick={() => void controls.submitAction?.({ type: 'giveUp' })}>{messages.giveUp}</Button>}
			<Button type="submit" variant="contained" endIcon={<Send />} disabled={disabled || sameAsLast}>
				{submitting ? messages.submitting : messages.sendSubmission}
			</Button>
		</ExerciseButtonRow>

		{submissionGroups.map(items => {
			const own = items.find(item => item.userId === participantId)
			const submission = own ?? items[items.length - 1]
			const viewed = adoptedUserId === (own ? undefined : submission.userId) && matchesInput(submission.action.input)
			return <GroupActionRow key={items[0].userId} description={<>{messages.submitted} {items.map(item => names.get(item.userId) ?? item.userId).join(', ')}</>}>
				<Button type="button" variant="contained" color="info" startIcon={<Search />} disabled={disabled || viewed} onClick={() => showSubmission(submission)}>{messages.viewSubmission}</Button>
				{own ? controls.cancelAction &&
					<Button type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled} onClick={() => void controls.cancelAction?.()}>{messages.cancelSubmission}</Button> :
					<Button type="button" variant="contained" endIcon={<Send />} disabled={disabled} onClick={() => {
						showSubmission(submission)
						void controls.submitAction?.({ ...submission.action, adoptUserHistory: submission.userId })
					}}>{messages.submitTheSame}</Button>}
			</GroupActionRow>
		})}

		{voters.length > 0 && <GroupActionRow description={<>{messages.givenUp} {voters.map(voter => names.get(voter.userId) ?? voter.userId).join(', ')}</>}>
			{ownAction?.type === 'giveUp' && controls.cancelAction && <Button type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled} onClick={() => void controls.cancelAction?.()}>{messages.cancelGivingUp}</Button>}
		</GroupActionRow>}

		{canResolve && <GroupActionRow description={<Typography component="span" sx={{ color: 'info.main', fontWeight: 'bold' }}>{allGaveUp ? messages.allGaveUp : messages.submissionsReceived}</Typography>}>
			<Button type="button" variant="contained" startIcon={allGaveUp ? <Clear /> : <Check />} disabled={disabled} onClick={() => void controls.resolveEvent?.()}>
				{allGaveUp ? messages.confirmGivingUp : messages.resolveEvent}
			</Button>
		</GroupActionRow>}

		{ownAction && !canResolve && missing && missing.length > 0 && <GroupActionRow description={<>{messages.missing} {missing.map(member => member.name).join(', ')}</>} />}

		{ownAction && !canResolve && missing?.length === 0 && activeMembers && activeMembers.length < 2 && <Typography color="warning.main">{messages.notEnoughSubmissions}</Typography>}
	</>
}

function GroupActionRow({ description, children }: PropsWithChildren<{ description: ReactNode }>) {
	return <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' }, gap: '0.6rem', my: '0.6rem' }}>
		<Box sx={{ flex: '1 1 auto' }}>{description}</Box>
		<Stack direction={{ xs: 'column', sm: 'row' }} spacing="0.6rem">{children}</Stack>
	</Box>
}
