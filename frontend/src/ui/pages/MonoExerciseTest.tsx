import { useState } from 'react'
import { Button, Stack } from '@mui/material'

import { IntegerInput } from '@step-wise/basic-inputs'
import { exercises as demoExercises } from '@step-wise/demo-exercises'
import { type GroupExerciseInstance, getCurrentState } from '@step-wise/exercise-definition'
import { type ExerciseGroup, ConnectedExerciseSession, LocalExerciseSession } from '@step-wise/exercise-manager'
import { Condition, Translation } from '@step-wise/i18n'
import { createMonoExerciseComponent, getIntegerFeedback } from '@step-wise/input-exercise-components'
import type { GroupInputExerciseReport, InputExerciseAction, MonoExerciseState } from '@step-wise/input-exercises'
import { M } from '@step-wise/math-display'

import { canResolveGroupEvent } from 'ui/eduTools/exercises/util'

const enterInteger = demoExercises.inputs.enterInteger.exercises.enterInteger
const address = { folder: ['eduContent', 'demo', 'inputs'], catalog: 'enterInteger', group: ['practice', 'enterInteger'] } as const
const problemAddress = { ...address, group: [...address.group, 'problem'] } as const
const feedbackAddress = { ...address, group: [...address.group, 'feedback'] } as const
const component = createMonoExerciseComponent(enterInteger, {
	Problem: ({ parameters: { x }, readOnly }) => <>
		<p><Translation {...problemAddress} id="text">Enter the number <M>{x}</M>.</Translation></p>
		<IntegerInput fieldId="ans" label={<Translation {...problemAddress} id="label">Enter <M>{x}</M> here</Translation>} prefix={<M>{x}=</M>} readOnly={readOnly} />
	</>,
	Solution: ({ parameters: { x } }) => <p>
		<Translation {...address} id="solution">You can click on the input field and type in the number <M>{x}</M>.<Condition value={x < 0}><Condition.True> A potential minus sign can also be added after typing in the number. The input field is smart enough to know that the minus sign must be at the front.</Condition.True></Condition></Translation>
	</p>,
	getFeedback: ({ input, solution, report, correct }) => {
		const answer = input.ans
		const expected = solution?.ans
		if (!correct && typeof answer === 'number' && typeof expected === 'number' && answer !== 0 && answer === -expected) {
			return { ans: { correct: false, message: answer > 0
				? <Translation {...feedbackAddress} id="noMinusSign">You forgot the minus sign.</Translation>
				: <Translation {...feedbackAddress} id="unnecessaryMinusSign">Try removing the minus sign.</Translation> } }
		}
		return { ans: getIntegerFeedback(answer, report?.ans) }
	},
	allowInsertSolution: true,
})

const exercises = [{ exerciseId: 'enterInteger', definition: enterInteger, component }]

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
