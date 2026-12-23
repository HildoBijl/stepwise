// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { useFieldDomainValue } from '@step-wise/form'
import { IntegerInput, MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { exercises as demoExercises } from '@step-wise/demo-exercises'
import type { UserExerciseAction } from '@step-wise/exercise-definition'
import { type ExerciseAttempt, type ExerciseCollection, ConnectedExerciseSession, ExerciseInspection, ExerciseOptionsProvider, LocalExerciseSession } from '@step-wise/exercise-manager'
import { I18nProvider, Translation, TranslationCatalog, TranslationGroup } from '@step-wise/i18n'
import { VirtualKeyboardProvider } from '@step-wise/input-components'
import { type InputExerciseAction, type InputExerciseReport, type MonoExerciseState, buildMonoExercise } from '@step-wise/input-exercises'

import { FeedbackTranslation } from '../feedback/index.ts'

import { createMonoExerciseComponent } from './createMonoExerciseComponent.tsx'

const original = demoExercises.inputs.enterInteger.exercises.enterInteger
const definition = { ...original, generateParameters: () => ({ x: -7 }) }
const minusHint = 'You forgot the minus sign.'

function register(exercise = definition, teacherMode = false): ExerciseCollection<undefined> {
	const Exercise = createMonoExerciseComponent(exercise, {
		Problem: ({ parameters: { x } }) => <>
			<p>Enter the number {x}.</p>
			<IntegerInput fieldId="ans" label={<Translation id="label" allowMissingProvider>Answer</Translation>} />
		</>,
		Solution: ({ solution }) => <p><Translation allowMissingProvider>Type {String(solution?.ans)} in the field.</Translation></p>,
		feedback: {
			fields: { ans: [({ input, solution, fieldReport }) => !fieldReport.correct && typeof solution?.ans === 'number' && input.ans === -solution.ans
				? <>
				<span><FeedbackTranslation id="minusSign">{minusHint}</FeedbackTranslation></span>
				<span><FeedbackTranslation shared group="signs" id="checkSign">Check the sign.</FeedbackTranslation></span>
				</> : undefined] },
		},
	})
	return [{ exerciseId: 'enterInteger', definition: exercise, component: props => <ExerciseOptionsProvider teacherMode={teacherMode}><Exercise {...props} /></ExerciseOptionsProvider> }]
}

afterEach(cleanup)

it('inserts the solution into fields revealed by another solution value', async () => {
	const definition = buildMonoExercise({
		metadata: {},
		getSolution: () => ({ count: 1, answer: 42 }),
		gradeInput: ({ input }) => input.count === 1 && input.answer === 42,
	})
	function Problem() {
		const count = useFieldDomainValue('count')
		return <>
			<MultipleChoiceInput fieldId="count" choices={['No answer', 'One answer']} />
			{count === 1 && <IntegerInput fieldId="answer" label="Conditional answer" />}
		</>
	}
	const Exercise = createMonoExerciseComponent(definition, { Problem, Solution: () => <p>42</p> })
	const exercises = [{ exerciseId: 'conditional', definition, component: (props: Parameters<typeof Exercise>[0]) => <ExerciseOptionsProvider teacherMode><Exercise {...props} /></ExerciseOptionsProvider> }]
	render(<LocalExerciseSession context={undefined} exercises={exercises} mode="demo" />, { wrapper: VirtualKeyboardProvider })
	expect(screen.queryByRole('textbox', { name: 'Conditional answer' })).toBeNull()
	fireEvent.click(await screen.findByRole('button', { name: 'Insert solution' }))
	await waitFor(() => expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Conditional answer' }).value).toBe('42'))
	fireEvent.click(screen.getByRole('button', { name: 'Submit and check' }))
	await screen.findByRole('button', { name: 'Next exercise' })
})

it('validates, gives the minus-sign hint for the graded value, and accepts a correct answer', async () => {
	render(<LocalExerciseSession context={undefined} exercises={register()} mode="demo" />, { wrapper: VirtualKeyboardProvider })
	const input = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	const check = screen.getByRole('button', { name: 'Submit and check' })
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
	act(() => input.focus())
	fireEvent.submit(input.form!)
	const next = await screen.findByRole('button', { name: 'Next exercise' })
	expect(document.activeElement).toBe(next)
	expect(screen.queryByRole('textbox', { name: 'Answer' })).toBeNull()
	const answer = screen.getByRole('group', { name: 'Answer' })
	expect(answer.textContent).toBe('−7')
	const fieldFeedback = document.getElementById(answer.getAttribute('aria-describedby') ?? '')
	expect(fieldFeedback?.textContent).toBeTruthy()
	const solution = screen.getByRole('button', { name: 'Solution' })
	expect(solution.getAttribute('aria-expanded')).toBe('false')
	const matches = solution.matches.bind(solution)
	// jsdom does not model switching from pointer input to keyboard focus.
	const focusVisible = vi.spyOn(solution, 'matches').mockImplementation(selector => selector === ':focus-visible' || matches(selector))
	act(() => solution.focus())
	expect(solution.hasAttribute('data-keyboard-focus')).toBe(true)
	fireEvent.pointerDown(solution)
	expect(solution.hasAttribute('data-keyboard-focus')).toBe(false)
	expect(document.activeElement).toBe(solution)
	fireEvent.click(solution)
	await screen.findByText('Type -7 in the field.')
	act(() => next.focus())
	act(() => solution.focus())
	expect(solution.hasAttribute('data-keyboard-focus')).toBe(true)
	focusVisible.mockRestore()
	fireEvent.click(screen.getByRole('button', { name: 'Next exercise' }))
	await waitFor(() => expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' }).value).toBe(''))
})

it('shows a lower-than-expected integer hint under the field and blocks an unchanged second submission', async () => {
	const exercise = { ...definition, generateParameters: () => ({ x: 30 }) }
	render(<LocalExerciseSession context={undefined} exercises={register(exercise)} mode="demo" />, { wrapper: VirtualKeyboardProvider })
	const input = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	const check = screen.getByRole<HTMLButtonElement>('button', { name: 'Submit and check' })
	fireEvent.change(input, { target: { value: '12' } })
	fireEvent.click(check)
	const message = await screen.findByText('Your answer is too small.')
	expect(input.getAttribute('aria-describedby')).toBe(message.id)
	expect(check.disabled).toBe(true)
	fireEvent.change(input, { target: { value: '13' } })
	expect(screen.queryByText('Your answer is too small.')).toBeNull()
	expect(check.disabled).toBe(false)
})

it('inserts the solution without submitting and reuses the loaded solution', async () => {
	const getSolution = vi.fn(original.getSolution!)
	render(<LocalExerciseSession context={undefined} exercises={register({ ...definition, getSolution }, true)} mode="example" />, { wrapper: VirtualKeyboardProvider })
	const input = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	fireEvent.click(await screen.findByRole('button', { name: 'Insert solution' }))
	expect(input.value).toBe('−7')
	expect(screen.queryByRole('button', { name: 'Next exercise' })).toBeNull()
	expect(screen.queryByRole('button', { name: 'I give up' })).toBeNull()
	expect(screen.getByRole('button', { name: 'Refresh example' })).toBeTruthy()
	fireEvent.click(screen.getByRole('button', { name: 'Solution' }))
	await screen.findByText('Type -7 in the field.')
	expect(getSolution).toHaveBeenCalledTimes(1)
})

it('reveals the worked solution when the learner gives up', async () => {
	const getSolution = vi.fn(original.getSolution!)
	render(<LocalExerciseSession context={undefined} exercises={register({ ...definition, getSolution })} mode="practice" />, { wrapper: VirtualKeyboardProvider })
	await screen.findByRole('textbox', { name: 'Answer' })
	expect(getSolution).toHaveBeenCalledOnce()
	expect(screen.queryByRole('button', { name: 'Insert solution' })).toBeNull()
	fireEvent.click(screen.getByRole('button', { name: 'I give up' }))
	await screen.findByText('Type -7 in the field.')
	expect(screen.queryByRole('textbox', { name: 'Answer' })).toBeNull()
	expect(screen.getByRole('button', { name: 'Next exercise' })).toBeTruthy()
})

type Attempt = ExerciseAttempt<InputExerciseAction, MonoExerciseState, { x: number }, InputExerciseReport> & { mode: 'solo' }
const emptyAttempt: Attempt = { id: 'integer', exerciseId: 'enterInteger', mode: 'solo', parameters: { x: -7 }, initialState: {}, history: [] }
const wrongAction = { type: 'input', input: { ans: { type: 'Integer', value: '7' } } } as const
const gradedAttempt: Attempt = {
	...emptyAttempt, history: [{ action: wrongAction, state: { attempted: true }, report: { ans: { correct: false, note: { code: 'missingMinusSign' } } } }],
}

it('renders a synchronous solution without suspending', () => {
	const getSolution = vi.fn(original.getSolution!)
	const exercises = register({ ...definition, getSolution })
	render(<ConnectedExerciseSession context={undefined} exercises={exercises} attempt={emptyAttempt} onSubmitAction={vi.fn()} />, { wrapper: VirtualKeyboardProvider })
	expect(screen.getByRole('textbox', { name: 'Answer' })).toBeTruthy()
	expect(screen.queryByRole('status')).toBeNull()
	expect(getSolution).toHaveBeenCalledOnce()
})

it('shows a solution error immediately when a synchronous callback throws', () => {
	const getSolution = vi.fn(() => { throw new Error('Solution could not be calculated.') })
	const exercises = register({ ...definition, getSolution })
	render(<ConnectedExerciseSession context={undefined} exercises={exercises} attempt={emptyAttempt} />, { wrapper: VirtualKeyboardProvider })
	expect(screen.getByRole('alert').textContent).toBe('The solution could not be loaded.')
	expect(screen.queryByRole('status')).toBeNull()
	expect(getSolution).toHaveBeenCalledOnce()
})

it('passes strict feedback from the host to the exercise resolver', async () => {
	const Exercise = createMonoExerciseComponent(definition, { Problem: () => <IntegerInput fieldId="ans" label="Answer" />, Solution: () => <p>Enter the requested number.</p> })
	const exercises: ExerciseCollection<undefined> = [{ exerciseId: gradedAttempt.exerciseId, definition, component: props => <ExerciseOptionsProvider strictChecks><Exercise {...props} /></ExerciseOptionsProvider> }]
	const attempt: Attempt = { ...gradedAttempt, history: [{ action: wrongAction, state: { attempted: true }, report: { ans: { correct: false, note: { code: 'unhandled' } } } }] }
	await expect(act(async () => { render(<ExerciseInspection context={undefined} exercises={exercises} attempt={attempt} />, { wrapper: VirtualKeyboardProvider }) })).rejects.toThrow(/Unhandled grading note "unhandled"/)
})

it('waits to render the problem and shows a central error if solution loading fails', async () => {
	let rejectSolution!: (error: Error) => void
	const getSolution = vi.fn(() => new Promise<{ ans: number }>((_resolve, reject) => { rejectSolution = reject }))
	const exercise = { ...definition, getSolution }
	const onFeedback = vi.fn()
	const onProblem = vi.fn()
	const component = createMonoExerciseComponent(exercise, {
		Problem: ({ solution }) => {
			onProblem(solution.ans)
			return <IntegerInput fieldId="ans" label="Answer" />
		},
		Solution: () => <p>Enter the requested number.</p>,
		feedback: { fields: { ans: [({ solution }) => {
			onFeedback(solution.ans)
			return undefined
		}] } },
	})
	const exercises = [{ exerciseId: gradedAttempt.exerciseId, definition: exercise, component }]
	await act(async () => render(<VirtualKeyboardProvider><ConnectedExerciseSession context={undefined} exercises={exercises} attempt={gradedAttempt} /></VirtualKeyboardProvider>))

	await waitFor(() => expect(getSolution).toHaveBeenCalledOnce())
	expect(onFeedback).not.toHaveBeenCalled()
	expect(onProblem).not.toHaveBeenCalled()
	expect(screen.getByRole('status').textContent).toBe('Loading exercise')
	await act(async () => rejectSolution(new Error('Solution could not be calculated.')))
	expect(onFeedback).not.toHaveBeenCalled()
	expect(onProblem).not.toHaveBeenCalled()
	expect((await screen.findByRole('alert')).textContent).toBe('The solution could not be loaded.')
})

it('passes undefined to feedback for an exercise defined without a solution', async () => {
	const exercise = buildMonoExercise<{ x: number }>({ metadata: {}, gradeInput: () => false })
	const onFeedback = vi.fn<(solution: undefined) => void>()
	const onProblem = vi.fn<(solution: undefined) => void>()
	const onSolution = vi.fn<(solution: undefined) => void>()
	const component = createMonoExerciseComponent(exercise, {
		Problem: ({ solution }) => {
			onProblem(solution)
			return <IntegerInput fieldId="ans" label="Answer" />
		},
		Solution: ({ solution }) => {
			onSolution(solution)
			return <p>Enter the requested number.</p>
		},
		feedback: { fields: { ans: [({ solution }) => {
			onFeedback(solution)
			return 'Check the answer format.'
		}] } },
	})
	const exercises = [{ exerciseId: gradedAttempt.exerciseId, definition: exercise, component }]
	await act(async () => render(<VirtualKeyboardProvider><ExerciseInspection context={undefined} exercises={exercises} attempt={gradedAttempt} /></VirtualKeyboardProvider>))

	await screen.findByText('Check the answer format.')
	await screen.findByText('Enter the requested number.')
	expect(onFeedback).toHaveBeenCalledWith(undefined)
	expect(onProblem).toHaveBeenCalledWith(undefined)
	expect(onSolution).toHaveBeenCalledWith(undefined)
})

it('preserves the form draft while recalculating an input-dependent solution', async () => {
	let releaseSolution!: (solution: { ans: number }) => void
	const pendingSolution = new Promise<{ ans: number }>(resolve => { releaseSolution = resolve })
	const exercise = buildMonoExercise<{ x: number }, { ans: number }, number>({
		metadata: {},
		getSolution: ({ inputDependency }) => inputDependency === 2 ? pendingSolution : { ans: 1 },
		updateInputDependency: ({ previousInputDependency }) => previousInputDependency,
		gradeInput: () => false,
	})
	const component = createMonoExerciseComponent(exercise, {
		Problem: ({ solution }) => <>
			<p>Expected: {solution.ans}</p>
			<IntegerInput fieldId="ans" label="Answer" />
		</>,
		Solution: () => null,
	})
	const exercises = [{ exerciseId: emptyAttempt.exerciseId, definition: exercise, component }]
	const onSubmitAction = vi.fn()
	const session = (attempt: Attempt) => <ConnectedExerciseSession context={undefined} exercises={exercises} attempt={attempt} onSubmitAction={onSubmitAction} />
	const { rerender } = await act(async () => render(session(emptyAttempt), { wrapper: VirtualKeyboardProvider }))
	const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	expect(screen.getByText('Expected: 1')).toBeTruthy()
	fireEvent.change(input, { target: { value: '12' } })
	const updated: Attempt = { ...gradedAttempt, history: [{ action: wrongAction, state: { attempted: true, inputDependency: 2 }, report: { ans: { correct: false } } }] }
	await act(async () => rerender(session(updated)))
	expect(screen.getByRole('status').textContent).toBe('Loading exercise')
	expect(screen.queryByRole('textbox', { name: 'Answer' })).toBeNull()
	await act(async () => releaseSolution({ ans: 2 }))
	await screen.findByText('Expected: 2')
	expect(screen.getByRole('textbox', { name: 'Answer' })).toBe(input)
	expect(input.value).toBe('12')
})

it('reuses an asynchronously loaded static solution for synchronous dependency changes', async () => {
	let releaseStatic!: (solution: { base: number }) => void
	const pendingStatic = new Promise<{ base: number }>(resolve => { releaseStatic = resolve })
	type Solution = { base: number, ans: number }
	const getStaticSolution = vi.fn(() => pendingStatic)
	const getSolution = vi.fn(({ staticSolution, inputDependency }: { staticSolution: Partial<Solution>, inputDependency: number | undefined }) => ({ ans: staticSolution.base! + (inputDependency ?? 0) }))
	const exercise = buildMonoExercise<{ x: number }, Solution, number>({
		metadata: {}, getStaticSolution, getSolution,
		updateInputDependency: ({ previousInputDependency }) => previousInputDependency,
		gradeInput: () => false,
	})
	const component = createMonoExerciseComponent(exercise, {
		Problem: ({ solution }) => <p>Expected: {solution.ans}</p>,
		Solution: () => null,
	})
	const exercises = [{ exerciseId: emptyAttempt.exerciseId, definition: exercise, component }]
	const session = (attempt: Attempt) => <ConnectedExerciseSession context={undefined} exercises={exercises} attempt={attempt} />
	const { rerender } = await act(async () => render(session(emptyAttempt), { wrapper: VirtualKeyboardProvider }))
	expect(screen.getByRole('status').textContent).toBe('Loading exercise')
	await act(async () => releaseStatic({ base: 10 }))
	await screen.findByText('Expected: 10')
	const updated: Attempt = { ...gradedAttempt, history: [{ action: wrongAction, state: { attempted: true, inputDependency: 2 }, report: { ans: { correct: false } } }] }
	rerender(session(updated))
	expect(screen.getByText('Expected: 12')).toBeTruthy()
	expect(screen.queryByRole('status')).toBeNull()
	rerender(session(emptyAttempt))
	expect(screen.getByText('Expected: 10')).toBeTruthy()
	expect(getStaticSolution).toHaveBeenCalledOnce()
	expect(getSolution).toHaveBeenCalledTimes(2)
})

it('registers problem, solution and feedback messages in their authoring scopes', async () => {
	const registerSource = vi.fn()
	await act(async () => render(<I18nProvider locale="en" sourceLocale="en" registerSource={registerSource}>
		<TranslationCatalog folder={['skills']} name="integer">
			<TranslationGroup path={['practice', 'enterInteger']}>
				<ExerciseInspection context={undefined} exercises={register()} attempt={gradedAttempt} />
			</TranslationGroup>
		</TranslationCatalog>
	</I18nProvider>, { wrapper: VirtualKeyboardProvider }))
	await screen.findByText(minusHint)
	await screen.findByText('Type -7 in the field.')
	expect(registerSource.mock.calls.map(([address]) => address)).toEqual(expect.arrayContaining([
		expect.objectContaining({ catalog: 'integer', group: ['practice', 'enterInteger', 'problem'], id: 'label' }),
		expect.objectContaining({ catalog: 'integer', group: ['practice', 'enterInteger'], id: 'solution' }),
		expect.objectContaining({ catalog: 'integer', group: ['practice', 'enterInteger', 'feedback'], id: 'minusSign' }),
		expect.objectContaining({ catalog: 'integer', group: ['practice', 'shared', 'feedback', 'signs'], id: 'checkSign' }),
	]))
})

it('locks the input during a connected submission and shows feedback from the resulting history', async () => {
	let finish!: () => void
	const onSubmitAction = vi.fn(() => new Promise<void>(resolve => { finish = resolve }))
	const exercises = register()
	const { rerender } = await act(async () => render(<ConnectedExerciseSession context={undefined} exercises={exercises} attempt={emptyAttempt} onSubmitAction={onSubmitAction} />, { wrapper: VirtualKeyboardProvider }))
	const input = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	fireEvent.change(input, { target: { value: '7' } })
	fireEvent.click(screen.getByRole('button', { name: 'Submit and check' }))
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

it('displays the selected answer in inspection', async () => {
	const exercises = register(definition, true)
	const { rerender } = await act(async () => render(<ExerciseInspection context={undefined} exercises={exercises} attempt={gradedAttempt} />, { wrapper: VirtualKeyboardProvider }))
	const answer = await screen.findByRole('group', { name: 'Answer' })
	expect(answer.textContent).toBe('7')
	expect(screen.queryByRole('textbox', { name: 'Answer' })).toBeNull()
	expect(screen.queryByRole('button', { name: 'Submit and check' })).toBeNull()
	expect(screen.queryByRole('button', { name: 'Insert solution' })).toBeNull()
	expect(screen.getByRole('button', { name: 'Solution' }).getAttribute('aria-expanded')).toBe('true')
	await screen.findByText(minusHint)
	rerender(<ExerciseInspection context={undefined} exercises={exercises} attempt={gradedAttempt} historyIndex={-1} />)
	expect(answer.textContent).toBe('')
	expect(screen.queryByText(minusHint)).toBeNull()
})

it('uses the group participant ID to select the answer in practice and inspection', async () => {
	const exercises = register(definition, true)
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
	const { rerender } = await act(async () => render(<ConnectedExerciseSession
		context={undefined} participantId="alice" exercises={exercises} attempt={attempt} onSubmitAction={vi.fn()}
	/>, { wrapper: VirtualKeyboardProvider }))
	expect((await screen.findByRole<HTMLInputElement>('textbox', { name: 'Answer' })).value).toBe('7')
	await screen.findByText(minusHint)
	expect(screen.getByRole('button', { name: 'Send submission' })).toBeTruthy()
	expect(screen.queryByRole('button', { name: 'Insert solution' })).toBeNull()

	await act(async () => rerender(<ExerciseInspection context={undefined} participantId="alice" exercises={exercises} attempt={attempt} />))
	await screen.findByText(minusHint)
	rerender(<ExerciseInspection context={undefined} participantId="bob" exercises={exercises} attempt={attempt} />)
	expect(screen.getByRole('group', { name: 'Answer' }).textContent).toBe('4')
	expect(screen.queryByRole('textbox', { name: 'Answer' })).toBeNull()
	expect(screen.queryByText(minusHint)).toBeNull()
})

it('uses group readiness and supports withdrawing, viewing, and copying pending work', async () => {
	const exercises = register()
	const members = [{ userId: 'alice', name: 'Alice', active: true }, { userId: 'bob', name: 'Bob', active: true }]
	const alice = { userId: 'alice', action: wrongAction }
	const bob = { userId: 'bob', action: { ...wrongAction, input: { ans: { type: 'Integer', value: '4' } } } }
	const onResolveEvent = vi.fn()
	const onCancelAction = vi.fn()
	const onSubmitAction = vi.fn()
	const session = (actions: UserExerciseAction<InputExerciseAction>[], canResolveEvent: boolean) => <ConnectedExerciseSession
		context={undefined} participantId="alice" exercises={exercises} attempt={{ ...emptyAttempt, mode: 'group', history: [{ actions }] }}
		group={{ members, canResolveEvent }} onSubmitAction={onSubmitAction} onResolveEvent={onResolveEvent} onCancelAction={onCancelAction}
	/>
	const { rerender } = await act(async () => render(session([alice], false), { wrapper: VirtualKeyboardProvider }))
	expect(await screen.findByText('Missing:')).toBeTruthy()
	expect(screen.getByText('Bob')).toBeTruthy()
	expect(screen.queryByText('The above input is not equal to your submitted solution.')).toBeNull()
	const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
	fireEvent.change(input, { target: { value: '5' } })
	expect(screen.getByText('The above input is not equal to your submitted solution.')).toBeTruthy()
	expect(screen.queryByRole('button', { name: 'Check submissions' })).toBeNull()
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Cancel submission' })))
	expect(onCancelAction).toHaveBeenCalledOnce()

	rerender(session([alice, bob], false))
	expect(screen.queryByRole('button', { name: 'Check submissions' })).toBeNull()
	rerender(session([alice, bob], true))
	fireEvent.click(screen.getAllByRole('button', { name: 'View submission' })[1])
	expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' }).value).toBe('4')
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Submit the same' })))
	expect(onSubmitAction).toHaveBeenCalledWith(expect.objectContaining({ action: { ...bob.action, adoptUserHistory: 'bob' } }))
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Check submissions' })))
	expect(onResolveEvent).toHaveBeenCalledOnce()

	// The history reference on a copied answer does not create another submission row.
	rerender(session([{ userId: 'alice', action: { ...bob.action, adoptUserHistory: 'bob' } }, bob], true))
	expect(screen.getByText('Alice').closest('[role="list"]')).toBe(screen.getByText('Bob').closest('[role="list"]'))
	expect(screen.getAllByRole('button', { name: 'View submission' })).toHaveLength(1)
	expect(screen.getByRole('button', { name: 'Cancel submission' })).toBeTruthy()
	expect(screen.queryByRole('button', { name: 'Submit the same' })).toBeNull()
})
