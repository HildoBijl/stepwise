import type { ReactNode } from 'react'
import { Box, Button, Chip } from '@mui/material'
import { Check, Clear, Face, Info, Search, Send, Warning } from '@mui/icons-material'

import type { UserExerciseAction } from '@step-wise/exercise-definition'
import type { ExerciseControls, ExerciseGroup } from '@step-wise/exercise-manager'
import type { FormSectionId } from '@step-wise/form'
import type { InputValueMap } from '@step-wise/input-interpretation'
import type { InputExerciseAction } from '@step-wise/input-exercises'

import { messages } from '../presentation/index.ts'

import { useExerciseFormState } from './useExerciseFormState.ts'

type InputAction = Extract<InputExerciseAction, { type: 'input' }>
type SubmittedInput = UserExerciseAction<InputAction>
type GroupMember = ExerciseGroup['members'][number]

const firstButton = { gridColumn: { xs: '1 / -1', sm: '3' } }
const lastButton = { gridColumn: { xs: '1 / -1', sm: '4' } }

export function GroupExerciseActions({ participantId, group, actions, lastAction, adoptedUserId, onAdopt, controls, pending, submitting, sectionIds, giveUpLabel, solvingStepWise, getPriorInput }: {
	participantId: string
	group?: ExerciseGroup
	actions: readonly UserExerciseAction<InputExerciseAction>[]
	lastAction?: InputExerciseAction
	adoptedUserId?: string
	onAdopt: (userId: string | undefined, sourceUserId?: string) => void
	controls: Pick<ExerciseControls<InputExerciseAction>, 'submitAction' | 'cancelAction' | 'resolveEvent'>
	pending: boolean
	submitting: boolean
	sectionIds?: readonly FormSectionId[]
	giveUpLabel?: ReactNode
	solvingStepWise?: boolean
	getPriorInput?: (userId: string) => InputValueMap
}) {
	// Determine the current status of the exercise form.
	const { store, fieldIds, isSubmitting, areInputsEqual, matchesInput } = useExerciseFormState(sectionIds)
	const disabled = pending || isSubmitting
	const ownAction = actions.find(item => item.userId === participantId)?.action
	const sameAsLast = lastAction?.type === 'input' && lastAction.adoptUserHistory === adoptedUserId && matchesInput(lastAction.input)

	// Group matching submissions of different group members together into submission groups.
	const inputs = actions.filter((item): item is SubmittedInput => item.action.type === 'input')
	const submissionGroups: SubmittedInput[][] = []
	const priorInputs = new Map(inputs.map(({ userId }) => [userId, Object.fromEntries(Object.entries(getPriorInput?.(userId) ?? {}).filter(([id]) => !fieldIds.includes(id)))]))
	for (const item of inputs) {
		const matchingSubmissionGroup = submissionGroups.find(([first]) => areInputsEqual(first.action.input, item.action.input) && areInputsEqual(priorInputs.get(first.userId) ?? {}, priorInputs.get(item.userId) ?? {}))
		if (matchingSubmissionGroup) matchingSubmissionGroup.push(item)
		else submissionGroups.push([item])
	}
	submissionGroups.sort((first, second) => Number(second.some(item => item.userId === participantId)) - Number(first.some(item => item.userId === participantId)))

	// Check the group members.
	const members = new Map(group?.members.map(member => [member.userId, member]))
	const getMembers = (items: readonly UserExerciseAction<InputExerciseAction>[]) => items
		.map(({ userId }) => members.get(userId) ?? { userId, name: userId, active: false })
		.sort((first, second) => Number(second.userId === participantId) - Number(first.userId === participantId) || Number(second.active) - Number(first.active))
	const voters = actions.filter(item => item.action.type === 'giveUp')
	const activeMembers = group?.members.filter(member => member.active)

	// Determine whether there are missing submissions.
	const missing = activeMembers?.filter(member => !actions.some(action => action.userId === member.userId))
	const canResolve = Boolean(ownAction && group?.canResolveEvent && controls.resolveEvent)
	const allGaveUp = voters.length === actions.length

	// Handler that lets a user see the submission of another user.
	function showSubmission({ action, userId }: SubmittedInput) {
		if (sectionIds === undefined) store.setInputValues(action.input)
		else store.patchInputValues(action.input)
		onAdopt(userId === participantId ? action.adoptUserHistory : userId, userId)
	}

	// Render the exercise buttons.
	return <Box sx={{
		display: 'grid', gridTemplateColumns: { xs: 'auto minmax(0, 1fr)', sm: 'auto minmax(0, 1fr) auto auto' },
		gap: '0.6rem', alignItems: 'center',
		'& > .MuiButton-root > span.groupActionLabel': { flex: 1 },
	}}>
		{ownAction?.type === 'input' && !(ownAction.adoptUserHistory === adoptedUserId && matchesInput(ownAction.input)) &&
			<GroupStatus gridColumn={{ xs: '1 / -1', sm: '1 / 3' }}>{messages.unequalSolution}</GroupStatus>}

		{ownAction?.type !== 'giveUp' && <Button sx={firstButton} type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled}
			onClick={() => void controls.submitAction?.({ type: 'giveUp' })}><span className="groupActionLabel">{giveUpLabel ?? messages.giveUp}</span></Button>}
		<Button sx={lastButton} type="submit" variant="contained" endIcon={<Send />} disabled={disabled || sameAsLast}>
			<span className="groupActionLabel">{submitting ? messages.submitting : messages.sendSubmission}</span>
		</Button>

		{submissionGroups.map(items => {
			const own = items.find(item => item.userId === participantId)
			const submission = own ?? items[items.length - 1]
			const viewed = adoptedUserId === (own ? own.action.adoptUserHistory : submission.userId) && matchesInput(submission.action.input)
			return <GroupMemberRow key={submission.userId} label={messages.submitted} members={getMembers(items)}>
				<Button sx={firstButton} type="button" variant="contained" color="info" startIcon={<Search />} disabled={disabled || viewed} onClick={() => showSubmission(submission)}><span className="groupActionLabel">{messages.viewSubmission}</span></Button>
				{own ? controls.cancelAction &&
					<Button sx={lastButton} type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled} onClick={() => void controls.cancelAction?.()}><span className="groupActionLabel">{messages.cancelSubmission}</span></Button> :
					<Button sx={lastButton} type="button" variant="contained" endIcon={<Send />} disabled={disabled} onClick={() => {
						showSubmission(submission)
						void controls.submitAction?.({ ...submission.action, adoptUserHistory: submission.userId })
					}}><span className="groupActionLabel">{messages.submitTheSame}</span></Button>}
			</GroupMemberRow>
		})}

		{voters.length > 0 && <GroupMemberRow label={solvingStepWise ? messages.solveStepWiseStatus : messages.givenUp} members={getMembers(voters)}>
			{ownAction?.type === 'giveUp' && controls.cancelAction && <Button sx={lastButton} type="button" variant="contained" color="secondary" startIcon={<Clear />} disabled={disabled} onClick={() => void controls.cancelAction?.()}><span className="groupActionLabel">{solvingStepWise ? messages.cancelSolveStepWise : messages.cancelGivingUp}</span></Button>}
		</GroupMemberRow>}

		{canResolve && <>
			<GroupStatus info gridColumn={{ xs: '1 / -1', sm: '1 / 4' }}>{allGaveUp ? (solvingStepWise ? messages.allStepWise : messages.allGaveUp) : messages.submissionsReceived}</GroupStatus>
			<Button sx={lastButton} type="button" variant="contained" startIcon={allGaveUp ? <Clear /> : <Check />} disabled={disabled} onClick={() => void controls.resolveEvent?.()}>
				<span className="groupActionLabel">{allGaveUp ? (solvingStepWise ? messages.confirmSolvingStepWise : messages.confirmGivingUp) : messages.resolveEvent}</span>
			</Button>
		</>}

		{ownAction && !canResolve && missing && missing.length > 0 && <GroupMemberRow label={messages.missing} members={missing} />}

		{ownAction && !canResolve && missing?.length === 0 && activeMembers && activeMembers.length < 2 && <GroupStatus>{messages.notEnoughSubmissions}</GroupStatus>}
	</Box>
}

function GroupMemberRow({ label, members, children }: { label: ReactNode, members: readonly GroupMember[], children?: ReactNode }) {
	return <>
		<Box sx={{ gridColumn: '1' }}>{label}</Box>
		<Box role="list" sx={{ gridColumn: '2', display: 'flex', flexWrap: 'wrap', gap: 1, p: 0.5 }}>
			{members.map(member => <Chip key={member.userId} role="listitem" size="small" icon={<Face />} color={member.active ? 'primary' : 'secondary'} label={member.name} />)}
		</Box>
		{children}
	</>
}

function GroupStatus({ children, info = false, gridColumn = '1 / -1' }: { children: ReactNode, info?: boolean, gridColumn?: string | { xs: string, sm: string } }) {
	return <Box sx={{ gridColumn, display: 'flex', alignItems: 'center', gap: '0.3rem', py: '0.25rem', color: info ? 'info.main' : 'warning.main', fontWeight: 'bold' }}>
		{info ? <Info /> : <Warning />}
		<span>{children}</span>
	</Box>
}
