// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { IntegerInput } from '@step-wise/basic-inputs'
import { exercises as demoExercises } from '@step-wise/demo-exercises'
import { type ExerciseAttempt, ConnectedExerciseSession, ExerciseInspection, LocalExerciseSession } from '@step-wise/exercise-manager'
import { VirtualKeyboardProvider } from '@step-wise/input-components'
import type { InputExerciseAction, InputExerciseReport, MonoExerciseState } from '@step-wise/input-exercises'

import { createMonoExerciseComponent } from './createMonoExerciseComponent.tsx'

const original = demoExercises.inputs.enterInteger.exercises.enterInteger
const definition = { ...original, generateParameters: () => ({ x: -7 }) }
const minusHint = 'You forgot the minus sign.'

function register(allowInsertSolution = false, exercise = definition) {
	const component = createMonoExerciseComponent(exercise, {
		Problem: ({ parameters: { x }, readOnly }) => <>
			<p>Enter the number {x}.</p>
			<IntegerInput fieldId="ans" label="Answer" readOnly={readOnly} />
		</>,
		Solution: ({ solution }) => <p>Type {String(solution?.ans)} in the field.</p>,
		getFeedback: ({ input, solution, correct }) => !correct && typeof solution?.ans === 'number' && input.ans === -solution.ans
			? { ans: { correct: false, message: minusHint } } : {},
		allowInsertSolution,
	})
	return [{ exerciseId: 'enterInteger', definition: exercise, component }]
}

afterEach(cleanup)

it('validates, gives the minus-sign hint for the graded value, and accepts a correct answer', async () => {
	render(<LocalExerciseSession context={undefined} exercises={register()} mode="demo" />, { wrapper: VirtualKeyboardProvider })
	const input = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	const check = screen.getByRole('button', { name: 'Check answer' })
	fireEvent.click(check)
	await screen.findByText('Enter a valid integer.')

	fireEvent.change(input, { target: { value: '7' } })
	fireEvent.click(check)
	await screen.findByText(minusHint)
	fireEvent.change(input, { target: { value: '5' } })
	expect(screen.queryByText(minusHint)).toBeNull()
	fireEvent.change(input, { target: { value: '7' } })
	expect(screen.getByText(minusHint)).toBeTruthy()

	fireEvent.change(input, { target: { value: '-7' } })
	fireEvent.click(check)
	await screen.findByText('Correct!')
	expect(input.readOnly).toBe(true)
	fireEvent.click(screen.getByRole('button', { name: 'Show solution' }))
	await screen.findByText('Type -7 in the field.')
	fireEvent.click(screen.getByRole('button', { name: 'Next exercise' }))
	await waitFor(() => expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' }).value).toBe(''))
})

it('inserts the solution without submitting and reuses the loaded solution', async () => {
	const getSolution = vi.fn(original.getSolution!)
	render(<LocalExerciseSession context={undefined} exercises={register(true, { ...definition, getSolution })} mode="example" />, { wrapper: VirtualKeyboardProvider })
	const input = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	fireEvent.click(await screen.findByRole('button', { name: 'Insert solution' }))
	expect(input.value).toBe('−7')
	expect(screen.queryByText('Correct!')).toBeNull()
	fireEvent.click(screen.getByRole('button', { name: 'Show solution' }))
	await screen.findByText('Type -7 in the field.')
	expect(getSolution).toHaveBeenCalledTimes(1)
})

it('reveals the worked solution when the learner gives up', async () => {
	const getSolution = vi.fn(original.getSolution!)
	render(<LocalExerciseSession context={undefined} exercises={register(false, { ...definition, getSolution })} mode="practice" />, { wrapper: VirtualKeyboardProvider })
	const input = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	expect(getSolution).not.toHaveBeenCalled()
	fireEvent.click(screen.getByRole('button', { name: 'Give up' }))
	await screen.findByText('Type -7 in the field.')
	expect(input.readOnly).toBe(true)
	expect(screen.getByRole('button', { name: 'Next exercise' })).toBeTruthy()
})

type Attempt = ExerciseAttempt<InputExerciseAction, MonoExerciseState, { x: number }, InputExerciseReport> & { mode: 'solo' }
const emptyAttempt: Attempt = { id: 'integer', exerciseId: 'enterInteger', mode: 'solo', parameters: { x: -7 }, initialState: {}, history: [] }
const wrongAction = { type: 'input', input: { ans: { type: 'Integer', value: '7' } } } as const
const gradedAttempt: Attempt = {
	...emptyAttempt, history: [{ action: wrongAction, state: { attempted: true }, report: { ans: { correct: false, compare: 1 } } }],
}

it('locks the input during a connected submission and shows feedback from the resulting history', async () => {
	let finish!: () => void
	const onSubmitAction = vi.fn(() => new Promise<void>(resolve => { finish = resolve }))
	const exercises = register()
	const { rerender } = render(<ConnectedExerciseSession context={undefined} exercises={exercises} attempt={emptyAttempt} onSubmitAction={onSubmitAction} />, { wrapper: VirtualKeyboardProvider })
	const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	fireEvent.change(input, { target: { value: '7' } })
	fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
	await waitFor(() => expect(input.readOnly).toBe(true))
	expect(onSubmitAction).toHaveBeenCalledWith(expect.objectContaining({ action: wrongAction }))
	expect(screen.queryByText(minusHint)).toBeNull()
	await act(async () => {
		rerender(<ConnectedExerciseSession context={undefined} exercises={exercises} attempt={gradedAttempt} onSubmitAction={onSubmitAction} />)
		finish()
	})
	await screen.findByText(minusHint)
	expect(input.readOnly).toBe(false)
})

it('restores selected history in read-only inspection', async () => {
	const exercises = register()
	const { rerender } = render(<ExerciseInspection context={undefined} exercises={exercises} attempt={gradedAttempt} />, { wrapper: VirtualKeyboardProvider })
	const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	expect(input.value).toBe('7')
	expect(input.readOnly).toBe(true)
	expect(screen.queryByRole('button', { name: 'Check answer' })).toBeNull()
	await screen.findByText(minusHint)
	rerender(<ExerciseInspection context={undefined} exercises={exercises} attempt={gradedAttempt} historyIndex={-1} />)
	expect(input.value).toBe('')
	expect(screen.queryByText(minusHint)).toBeNull()
})

it('uses the group participant ID to select the answer in practice and inspection', async () => {
	const exercises = register()
	const attempt = {
		...emptyAttempt,
		mode: 'group',
		history: [{
			actions: [
				{ userId: 'alice', action: wrongAction },
				{ userId: 'bob', action: { ...wrongAction, input: { ans: { type: 'Integer', value: '4' } } } },
			],
			state: { attemptedBy: ['alice', 'bob'] },
			report: { alice: { ans: { correct: false } }, bob: { ans: { correct: false } } },
		}],
	} as const
	const { rerender } = render(<ConnectedExerciseSession
		context={undefined} participantId="alice" exercises={exercises} attempt={attempt} onSubmitAction={vi.fn()}
	/>, { wrapper: VirtualKeyboardProvider })
	expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' }).value).toBe('7')
	await screen.findByText(minusHint)
	expect(screen.getByRole('button', { name: 'Check answer' })).toBeTruthy()

	rerender(<ExerciseInspection context={undefined} participantId="alice" exercises={exercises} attempt={attempt} />)
	await screen.findByText(minusHint)
	rerender(<ExerciseInspection context={undefined} participantId="bob" exercises={exercises} attempt={attempt} />)
	const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	expect(input.value).toBe('4')
	expect(input.readOnly).toBe(true)
	expect(screen.queryByText(minusHint)).toBeNull()
})
