// @vitest-environment jsdom

import { StrictMode } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import type { Exercise } from '@step-wise/exercise-definition'

import { type ExerciseAttempt, type ExerciseCollection, type ExerciseView, ConnectedExerciseSession, ExerciseInspection, ExerciseOptionsProvider, LocalExerciseSession, useExercise, useExerciseOptions } from './index.ts'

type Action = { type: 'add' }
type State = { count: number }
type Parameters = { initial: number }
type Report = { changed: boolean }
type Attempt = ExerciseAttempt<Action, State, Parameters, Report> & { mode: 'solo', eventIndex: number }
type View = ExerciseView<Action, State, Parameters, Report, undefined>

const action: Action = { type: 'add' }
const initialState = { count: 0 }
const first: Attempt = {
	id: 'first', exerciseId: 'first-counter', mode: 'solo', eventIndex: 1,
	parameters: { initial: 0 }, initialState,
	history: [{ action, state: { count: 1 }, report: { changed: true } }],
}
const second: Attempt = {
	...first, id: 'second', exerciseId: 'second-counter', eventIndex: 0, history: [],
}

const definition: Exercise<{}, Action, State, Parameters, Report> = {
	metadata: {},
	generateParameters: async ({ example }) => ({ initial: example ? 5 : 0 }),
	getInitialState: ({ parameters }) => ({ count: parameters.initial }),
	processSoloAction: async ({ state }) => ({ state: { count: state.count + 1 }, report: { changed: true } }),
}

const exercises = [
	{ exerciseId: 'first-counter', definition, component: Counter },
	{ exerciseId: 'second-counter', definition, component: SecondCounter },
] satisfies ExerciseCollection<undefined>

function Counter({ state, controls, pendingOperation, operationError }: View) {
	return <>
		<div>Count {state.count}</div>
		<History />
		{controls.submitAction && <>
			<button disabled={pendingOperation !== undefined} onClick={() => void controls.submitAction?.(action)}>Add</button>
			<button onClick={() => {
				void controls.submitAction?.(action)
				void controls.submitAction?.(action)
			}}>Submit twice</button>
		</>}
		{controls.startNewExercise && <button onClick={() => void controls.startNewExercise?.()}>Next</button>}
		{controls.overrideState && <button disabled={pendingOperation !== undefined} onClick={() => void controls.overrideState?.({ count: 10 })}>Override state</button>}
		{controls.cancelAction && <button onClick={() => void controls.cancelAction?.()}>Cancel action</button>}
		{controls.resolveEvent && <button onClick={() => void controls.resolveEvent?.()}>Resolve event</button>}
		{operationError && <div role="alert">{operationError.error.message}</div>}
	</>
}

function History() {
	const { mode, attempt } = useExercise<Action, State, Parameters, Report>()
	const event = attempt.history.at(-1)
	const report = event && 'report' in event ? event.report : undefined
	return <div>{mode}: {attempt.history.length} actions{report?.changed && ' with report'}</div>
}

function SecondCounter(view: View) {
	return <><div>Second counter</div><Counter {...view} /></>
}

function createPendingRequest() {
	let reject!: (error: Error) => void
	const promise = new Promise<void>((_resolve, rejectPromise) => { reject = rejectPromise })
	return { promise, reject }
}

afterEach(cleanup)

it('provides host options independently of the exercise view', () => {
	function OptionsCounter(view: View) {
		const { teacherMode, strictChecks } = useExerciseOptions()
		expect(view).not.toHaveProperty('teacherMode')
		expect(view).not.toHaveProperty('strictChecks')
		return <div>Teacher mode: {String(teacherMode)}, strict checks: {String(strictChecks)}</div>
	}
	const collection = [{ exerciseId: first.exerciseId, definition, component: OptionsCounter }]
	const inspection = <ExerciseInspection context={undefined} exercises={collection} attempt={first} />
	const { rerender } = render(inspection)
	expect(screen.getByText('Teacher mode: false, strict checks: false')).toBeTruthy()
	rerender(<ExerciseOptionsProvider teacherMode strictChecks>{inspection}</ExerciseOptionsProvider>)
	expect(screen.getByText('Teacher mode: true, strict checks: true')).toBeTruthy()
})

it('generates the pinned example, records a local report, and starts a fresh attempt through the exercise controls', async () => {
	render(<LocalExerciseSession exercises={exercises} context={undefined} exerciseId="second-counter" mode="example" />)
	await screen.findByText('Second counter')
	expect(screen.getByText('Count 5')).toBeTruthy()
	expect(screen.getByText('example: 0 actions')).toBeTruthy()
	fireEvent.click(screen.getByRole('button', { name: 'Add' }))
	await screen.findByText('Count 6')
	expect(screen.getByText('example: 1 actions with report')).toBeTruthy()
	fireEvent.click(screen.getByRole('button', { name: 'Next' }))
	await screen.findByText('Count 5')
	expect(screen.getByText('example: 0 actions')).toBeTruthy()
})

it('can override the state of a local attempt, resetting its history and retaining the parameters', async () => {
	const generateParameters = vi.fn(definition.generateParameters)
	const processSoloAction = vi.fn(definition.processSoloAction)
	const collection = [{
		...exercises[0],
		definition: { ...definition, generateParameters, processSoloAction },
		component: (view: View) => <>
			<Counter {...view} />
			<div>Attempt {view.attempt.id}</div>
			<div>Initial count {view.attempt.initialState.count}</div>
			<div>Parameter {view.attempt.parameters.initial}</div>
		</>,
	}]
	const session = (allowStateOverrides = false) => <LocalExerciseSession exercises={collection} context={undefined} exerciseId="first-counter" mode="example" allowStateOverrides={allowStateOverrides} />
	const { rerender } = render(session())
	await screen.findByText('Count 5')
	expect(screen.queryByRole('button', { name: 'Override state' })).toBeNull()

	rerender(session(true))
	const originalId = screen.getByText(/^Attempt /).textContent
	fireEvent.click(screen.getByRole('button', { name: 'Add' }))
	await screen.findByText('Count 6')
	expect(screen.getByText('example: 1 actions with report')).toBeTruthy()

	fireEvent.click(screen.getByRole('button', { name: 'Override state' }))
	await screen.findByText('Count 10')
	expect(screen.getByText('example: 0 actions')).toBeTruthy()
	expect(screen.getByText('Initial count 10')).toBeTruthy()
	expect(screen.getByText('Parameter 5')).toBeTruthy()
	expect(screen.getByText(/^Attempt /).textContent).not.toBe(originalId)
	expect(generateParameters).toHaveBeenCalledOnce()
	expect(processSoloAction).toHaveBeenCalledOnce()

	fireEvent.click(screen.getByRole('button', { name: 'Add' }))
	await screen.findByText('Count 11')
	expect(screen.getByText('example: 1 actions with report')).toBeTruthy()
	expect(processSoloAction).toHaveBeenCalledTimes(2)
	rerender(session())
	expect(screen.queryByRole('button', { name: 'Override state' })).toBeNull()
})

it('keeps a local history prefix and submits from the overridden state atomically', async () => {
	const processSoloAction = vi.fn(definition.processSoloAction)
	const collection = [{
		...exercises[0],
		definition: { ...definition, processSoloAction },
		component: (view: View) => <>
			<Counter {...view} />
			<button onClick={() => void view.controls.overrideState?.({ count: 10 }, { retainHistory: 1, action })}>Retry from checkpoint</button>
			<div>{view.attempt.mode === 'solo' && view.attempt.history.map(event => event.action.type).join(', ')}</div>
		</>,
	}]
	render(<LocalExerciseSession exercises={collection} context={undefined} exerciseId="first-counter" mode="example" allowStateOverrides />)
	await screen.findByText('Count 5')
	fireEvent.click(screen.getByRole('button', { name: 'Add' }))
	await screen.findByText('Count 6')
	fireEvent.click(screen.getByRole('button', { name: 'Add' }))
	await screen.findByText('Count 7')
	fireEvent.click(screen.getByRole('button', { name: 'Retry from checkpoint' }))
	await screen.findByText('Count 11')
	expect(screen.getByText('add, overrideState, add')).toBeTruthy()
	expect(processSoloAction).toHaveBeenCalledTimes(3)
	expect(processSoloAction).toHaveBeenLastCalledWith(expect.objectContaining({ action, state: { count: 10 } }))
})

it('reports unavailable local registrations', () => {
	render(<LocalExerciseSession exercises={exercises} context={undefined} mode="demo" exerciseId="missing" renderUnavailable={status => status.reason} />)
	expect(screen.getByText('missingRegistration')).toBeTruthy()
})

it('selects from the full local collection using exercise weights', async () => {
	const weightedExercises = [
		{ ...exercises[0], definition: { ...definition, metadata: { weight: 0 } } },
		exercises[1],
	]
	render(<LocalExerciseSession exercises={weightedExercises} context={undefined} mode="practice" />)
	await screen.findByText('Second counter')
	expect(screen.getByText('Count 0')).toBeTruthy()
	expect(screen.getByText('practice: 0 actions')).toBeTruthy()
})

it('waits for loading to finish and requests an initial server attempt only once', async () => {
	const onStartNewExercise = vi.fn()
	const { rerender } = render(<StrictMode>
		<ConnectedExerciseSession exercises={exercises} context={undefined} attempt={undefined} onStartNewExercise={onStartNewExercise} />
	</StrictMode>)
	expect(onStartNewExercise).not.toHaveBeenCalled()
	await act(async () => rerender(<StrictMode>
		<ConnectedExerciseSession exercises={exercises} context={undefined} attempt={null} onStartNewExercise={onStartNewExercise} />
	</StrictMode>))
	expect(onStartNewExercise).toHaveBeenCalledExactlyOnceWith({ attempt: null, signal: expect.any(AbortSignal) })
})

it('lets the application present and retry an initial start failure', async () => {
	const onStartNewExercise = vi.fn().mockRejectedValueOnce(new Error('Could not start')).mockResolvedValueOnce(undefined)
	render(<ConnectedExerciseSession
		exercises={exercises}
		context={undefined}
		attempt={null}
		onStartNewExercise={onStartNewExercise}
		renderStartError={(error, retry) => <button onClick={() => void retry()}>{error.message}</button>}
	/>)
	const retry = await screen.findByRole('button', { name: 'Could not start' })
	await act(async () => fireEvent.click(retry))
	expect(onStartNewExercise).toHaveBeenCalledTimes(2)
	expect(screen.queryByRole('button')).toBeNull()
})

it('sends one action with the server snapshot and allows retry after failure', async () => {
	const request = createPendingRequest()
	const onSubmitAction = vi.fn().mockReturnValueOnce(request.promise).mockResolvedValueOnce(undefined)
	const { rerender } = render(<ConnectedExerciseSession exercises={exercises} context={undefined} attempt={first} onSubmitAction={onSubmitAction} />)
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Submit twice' })))
	expect(onSubmitAction).toHaveBeenCalledExactlyOnceWith({ attempt: first, action, signal: expect.any(AbortSignal) })
	expect(screen.getByText('Count 1')).toBeTruthy()
	expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Add' }).disabled).toBe(true)

	await act(async () => request.reject(new Error('Server unavailable')))
	expect(screen.getByRole('alert').textContent).toBe('Server unavailable')
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Add' })))
	expect(onSubmitAction).toHaveBeenCalledTimes(2)
	expect(screen.queryByRole('alert')).toBeNull()
	expect(screen.getByText('Count 1')).toBeTruthy()

	const updated = { ...first, eventIndex: 2, history: [...first.history, { action, state: { count: 2 } }] }
	rerender(<ConnectedExerciseSession exercises={exercises} context={undefined} attempt={updated} onSubmitAction={onSubmitAction} />)
	expect(screen.getByText('Count 2')).toBeTruthy()
})

it('aborts pending work when the server selects a different registered exercise', async () => {
	const request = createPendingRequest()
	const onStartNewExercise = vi.fn((_input: { signal: AbortSignal }) => request.promise)
	const { rerender } = render(<ConnectedExerciseSession exercises={exercises} context={undefined} attempt={first} onStartNewExercise={onStartNewExercise} />)
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Next' })))
	const signal = onStartNewExercise.mock.calls[0][0].signal
	rerender(<ConnectedExerciseSession exercises={exercises} context={undefined} attempt={second} onStartNewExercise={onStartNewExercise} />)
	expect(signal.aborted).toBe(true)
	await act(async () => request.reject(new Error('Old request')))
	expect(screen.getByText('Second counter')).toBeTruthy()
	expect(screen.queryByRole('alert')).toBeNull()
})

it('offers group controls for a connected group attempt', async () => {
	const attempt = { ...first, mode: 'group', history: [{ actions: [{ userId: 'student', action }] }] } as const
	const onCancelAction = vi.fn()
	const onResolveEvent = vi.fn()
	render(<ConnectedExerciseSession exercises={exercises} context={undefined} attempt={attempt} onCancelAction={onCancelAction} onResolveEvent={onResolveEvent} />)
	expect(screen.getByText('Count 0')).toBeTruthy()
	expect(screen.queryByRole('button', { name: 'Override state' })).toBeNull()
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Cancel action' })))
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Resolve event' })))
	expect(onCancelAction).toHaveBeenCalledExactlyOnceWith({ attempt, signal: expect.any(AbortSignal) })
	expect(onResolveEvent).toHaveBeenCalledExactlyOnceWith({ attempt, signal: expect.any(AbortSignal) })
})

it('renders inspection with only the selected history and no mutation controls', () => {
	const { rerender } = render(<ExerciseInspection exercises={exercises} context={undefined} attempt={first} historyIndex={-1} />)
	expect(screen.getByText('Count 0')).toBeTruthy()
	expect(screen.getByText('inspection: 0 actions')).toBeTruthy()
	expect(screen.queryByRole('button')).toBeNull()

	rerender(<ExerciseInspection exercises={exercises} context={undefined} attempt={first} historyIndex={0} />)
	expect(screen.getByText('Count 1')).toBeTruthy()
	expect(screen.getByText('inspection: 1 actions with report')).toBeTruthy()
	expect(screen.queryByRole('button')).toBeNull()
})
