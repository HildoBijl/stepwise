import { useState } from 'react'
import { Button, Stack } from '@mui/material'

import { exercises as demoExercises } from '@step-wise/demo-exercises'
import { type GroupExerciseInstance, getCurrentState } from '@step-wise/exercise-definition'
import { type ExerciseCollection, type ExerciseGroup, ConnectedExerciseSession, ExerciseOptionsProvider, LocalExerciseSession } from '@step-wise/exercise-manager'
import { TranslationGroup } from '@step-wise/i18n'
import type { GroupInputExerciseReport, InputExerciseAction, MonoExerciseState } from '@step-wise/input-exercises'

import { exerciseComponent as EnterInteger } from 'ui/modules/content/demo/inputs/enterInteger/exercises/enterInteger'
import { canResolveGroupEvent } from 'ui/eduTools/exercises/util/groupReadiness'
import { ModuleTranslationScope } from 'ui/eduTools/skills/components'

const enterInteger = demoExercises.inputs.enterInteger.exercises.enterInteger
const exercises: ExerciseCollection<undefined> = [{
	exerciseId: 'enterInteger', definition: enterInteger, component: props => <ModuleTranslationScope moduleId="enterInteger">
		<TranslationGroup path={['practice', 'enterInteger']}>
			<ExerciseOptionsProvider teacherMode strictChecks={import.meta.env.DEV}>
				<EnterInteger {...props} />
			</ExerciseOptionsProvider>
		</TranslationGroup>
	</ModuleTranslationScope>,
}]

export function MonoExerciseTest() {
	const [groupDemo, setGroupDemo] = useState(false)
	return <>
		<Button onClick={() => setGroupDemo(current => !current)}>{groupDemo ? 'Try solo practice' : 'Try group practice'}</Button>
		{groupDemo ? <GroupDemo /> : <LocalExerciseSession exercises={exercises} context={undefined} mode="demo" fallback="Starting exercise…" />}
	</>
}

const demoGroup = {
	members: [{ userId: 'learner', name: 'You', active: true }, { userId: 'teammate', name: 'Teammate', active: true }],
} satisfies Pick<ExerciseGroup, 'members'>
type GroupAttempt = GroupExerciseInstance<InputExerciseAction, MonoExerciseState, { x: number }, GroupInputExerciseReport> & { id: number, exerciseId: string }

function GroupDemo() {
	const [attempt, setAttempt] = useState<GroupAttempt>({
		id: 1, exerciseId: 'enterInteger', mode: 'group', parameters: { x: 30 }, initialState: {}, history: [],
	})
	const group = { ...demoGroup, canResolveEvent: canResolveGroupEvent(demoGroup, attempt.history) }
	const done = Boolean(getCurrentState(attempt).done)

	function updateAction(userId: string, action?: InputExerciseAction) {
		setAttempt(current => {
			const last = current.history.at(-1)
			const pending = last && !('state' in last) ? last : undefined
			const history = pending ? current.history.slice(0, -1) : current.history
			const actions = (pending?.actions ?? []).filter(entry => entry.userId !== userId)
			if (action) actions.push({ userId, action })
			return { ...current, history: actions.length ? [...history, { actions }] : history }
		})
	}

	return <>
		<Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap' }}>
			<Button disabled={done} onClick={() => updateAction('teammate', { type: 'input', input: { ans: { type: 'Integer', value: String(attempt.parameters.x - 1) } } })}>Simulate teammate submission</Button>
			<Button disabled={done} onClick={() => updateAction('teammate', { type: 'giveUp' })}>Simulate teammate giving up</Button>
		</Stack>
		<ConnectedExerciseSession
			exercises={exercises}
			context={undefined}
			attempt={attempt}
			participantId="learner"
			group={group}
			onSubmitAction={({ action }) => updateAction('learner', action)}
			onCancelAction={() => updateAction('learner')}
			onResolveEvent={async ({ attempt: current, signal }) => {
				const last = current.history.at(-1)
				if (!last || 'state' in last || !canResolveGroupEvent(demoGroup, current.history)) return
				const result = await enterInteger.processGroupActions({
					parameters: current.parameters, context: undefined, state: getCurrentState(current), actions: last.actions,
				})
				signal.throwIfAborted()
				setAttempt({ ...current, history: [...current.history.slice(0, -1), { actions: last.actions, ...result }] })
			}}
			onStartNewExercise={() => setAttempt(current => ({ ...current, id: current.id + 1, history: [] }))}
		/>
	</>
}
