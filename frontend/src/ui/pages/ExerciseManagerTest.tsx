import { useState } from 'react'
import { Button, Stack, Typography } from '@mui/material'

import { type Exercise, getCurrentState } from '@step-wise/exercise-definition'
import { type ExerciseAttempt, type ExerciseCollection, type ExerciseView, ConnectedExerciseSession, ExerciseInspection, LocalExerciseSession } from '@step-wise/exercise-manager'

type CounterAction = { type: 'count' }
type CounterState = { count: number }
type CounterParameters = { target: number }
type CounterReport = { reachedTarget: boolean }
type CounterAttempt = ExerciseAttempt<CounterAction, CounterState, CounterParameters, CounterReport> & { mode: 'solo' }
type CounterView = ExerciseView<CounterAction, CounterState, CounterParameters, CounterReport, undefined>

const counter = createDefinition(0, 3, 1)
const countdown = createDefinition(3, 0, -1)
const exercises = [
	{ exerciseId: 'counter', definition: counter, component: Counter },
	{ exerciseId: 'countdown', definition: countdown, component: Countdown },
] satisfies ExerciseCollection<undefined>

const savedAttempt: CounterAttempt = {
	id: 1,
	exerciseId: 'counter',
	mode: 'solo',
	parameters: { target: 3 },
	initialState: { count: 0 },
	history: [{ action: { type: 'count' }, state: { count: 1 }, report: { reachedTarget: false } }],
}

function createDefinition(start: number, target: number, change: number): Exercise<{}, CounterAction, CounterState, CounterParameters, CounterReport> {
	return {
		metadata: {},
		generateParameters: () => ({ target }),
		getInitialState: () => ({ count: start }),
		processSoloAction: ({ state, parameters }) => {
			const count = state.count + change
			return { state: { count }, report: { reachedTarget: count === parameters.target } }
		},
	}
}

export function ExerciseManagerTest() {
	const [attempts, setAttempts] = useState([savedAttempt])
	const [failNext, setFailNext] = useState(false)
	const [inspectionId, setInspectionId] = useState(savedAttempt.id)
	const [historyIndex, setHistoryIndex] = useState<number>()
	const currentAttempt = attempts.at(-1)!
	const inspectionAttempt = attempts.find(attempt => attempt.id === inspectionId) ?? currentAttempt

	return <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
		<Typography>The simulated server starts from a saved attempt. All changes stay in memory.</Typography>
		<div>
			<Typography variant="subtitle1">Local demo</Typography>
			<LocalExerciseSession exercises={exercises} context={undefined} mode="demo" fallback="Starting exercise…" />
		</div>
		<div>
			<Typography variant="subtitle1">Simulated server</Typography>
			<ConnectedExerciseSession
				exercises={exercises}
				context={undefined}
				attempt={currentAttempt}
				onSubmitAction={async ({ attempt, action, signal }) => {
					await simulateServerDelay(signal)
					if (failNext) {
						setFailNext(false)
						throw new Error('Simulated server error. Try the action again.')
					}
					const definition = attempt.exerciseId === 'counter' ? counter : countdown
					const result = await definition.processSoloAction!({
						action, parameters: attempt.parameters, state: getCurrentState(attempt), context: undefined,
					})
					signal.throwIfAborted()
					const updated = { ...attempt, history: [...attempt.history, { action, ...result }] }
					setAttempts(current => current.map(item => item.id === updated.id ? updated : item))
				}}
				onStartNewExercise={async ({ attempt, signal }) => {
					await simulateServerDelay(signal)
					const countDown = attempt?.exerciseId === 'counter'
					const definition = countDown ? countdown : counter
					const parameters = await definition.generateParameters({ example: false, context: undefined })
					const initialState = await definition.getInitialState({ parameters, context: undefined })
					signal.throwIfAborted()
					setAttempts(current => [...current, {
						id: current.length + 1, exerciseId: countDown ? 'countdown' : 'counter',
						mode: 'solo', parameters, initialState, history: [],
					}])
				}}
			/>
			<Button disabled={failNext} onClick={() => setFailNext(true)}>{failNext ? 'Next action will fail' : 'Fail next action'}</Button>
		</div>
		<div>
			<Typography variant="subtitle1">Inspection</Typography>
			<Stack direction="row" spacing={1} aria-label="Attempts" role="group">
				{attempts.map(attempt => <Button key={attempt.id} aria-pressed={attempt.id === inspectionAttempt.id} onClick={() => {
					setInspectionId(attempt.id)
					setHistoryIndex(undefined)
				}}>Attempt {attempt.id}</Button>)}
			</Stack>
			<Stack direction="row" spacing={1} aria-label="History" role="group">
				<Button aria-pressed={historyIndex === -1} onClick={() => setHistoryIndex(-1)}>Initial state</Button>
				{inspectionAttempt.history.map((_, index) => <Button key={index} aria-pressed={index === (historyIndex ?? inspectionAttempt.history.length - 1)} onClick={() => setHistoryIndex(index)}>
					Action {index + 1}
				</Button>)}
			</Stack>
			<ExerciseInspection exercises={exercises} context={undefined} attempt={inspectionAttempt} {...(historyIndex !== undefined && { historyIndex })} />
		</div>
	</Stack>
}

async function simulateServerDelay(signal: AbortSignal) {
	await new Promise(resolve => setTimeout(resolve, 450))
	signal.throwIfAborted()
}

function Counter(view: CounterView) {
	return <CounterControls view={view} label="Counter" actionLabel="Add one" />
}

function Countdown(view: CounterView) {
	return <CounterControls view={view} label="Countdown" actionLabel="Subtract one" />
}

function CounterControls({ view: { attempt, state, pendingOperation, operationError, controls }, label, actionLabel }: { view: CounterView, label: string, actionLabel: string }) {
	const lastReport = attempt.mode === 'solo' ? attempt.history.at(-1)?.report : undefined
	return <>
		<Typography aria-live="polite">
			{label} {state.count} (target {attempt.parameters.target}). {attempt.history.length} recorded actions.
			{lastReport?.reachedTarget && ' Target reached!'}
		</Typography>
		{controls.submitAction && <Button disabled={pendingOperation !== undefined} onClick={() => void controls.submitAction?.({ type: 'count' })}>
			{pendingOperation === 'submitAction' ? 'Submitting…' : actionLabel}
		</Button>}
		{controls.startNewExercise && <Button disabled={pendingOperation !== undefined} onClick={() => void controls.startNewExercise?.()}>
			{pendingOperation === 'startNewExercise' ? 'Starting…' : 'Next exercise'}
		</Button>}
		{operationError && <Typography role="alert" color="error">{operationError.error.message}</Typography>}
	</>
}
