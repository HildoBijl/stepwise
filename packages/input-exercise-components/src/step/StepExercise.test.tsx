// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { IntegerInput, MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { exercises as demoExercises } from '@step-wise/demo-exercises'
import { type ExerciseCollection, ConnectedExerciseSession, ExerciseInspection, LocalExerciseSession } from '@step-wise/exercise-manager'
import { VirtualKeyboardProvider } from '@step-wise/input-components'
import { type InputExerciseAction, type StepExerciseState, type StepExerciseHistoryByMode, buildStepExercise, createStepExerciseMetadata } from '@step-wise/input-exercises'


import { createStepExerciseComponent } from './createStepExerciseComponent.tsx'
import { StepHint, StepInputArea, Substep } from './scope.tsx'
import { getExampleStepOverride } from './history.ts'
import { ExampleStepSelect } from './example.tsx'

const parameters = { a: 2, b: 3, c: 4, d: 5, mapping: [0, 1] }
const original = demoExercises.stepExercises.summationAndMultiplication.exercises.summationAndMultiplication2
const definition = { ...original, generateParameters: () => parameters }
const checkFirstProduct = vi.fn((correct: boolean) => correct ? 'First product is correct.' : undefined)
const firstStepSolution = vi.fn()
const component = createStepExerciseComponent(definition, {
	Problem: () => <StepInputArea><IntegerInput fieldId="ans" label="Main answer" /><StepHint><p>Remember the order of operations.</p></StepHint></StepInputArea>,
	steps: [
		{
			Problem: ({ solution }) => {
				firstStepSolution(solution.ans)
				return <>
					<p>Choose the first operation.</p>
					<StepInputArea fallback={<p>Identify the operation that comes first.</p>}><MultipleChoiceInput fieldId="order" choices={['Addition', 'Multiplication']} /></StepInputArea>
				</>
			},
			Solution: () => <p>Multiplication first.</p>,
		},
		{
			Problem: () => <StepInputArea>
				<Substep substep={1}><IntegerInput fieldId="ab" label="First product" feedbackDependencies={['order']} /></Substep>
				<Substep substep={2}><IntegerInput fieldId="cd" label="Second product" /></Substep>
			</StepInputArea>,
			Solution: () => <p>The products are 6 and 20.</p>,
		},
		{
			Problem: () => <StepInputArea><IntegerInput fieldId="ans" label="Final answer" /></StepInputArea>,
			Solution: () => <p>The answer is 26.</p>,
		},
	],
	feedback: { fields: {
		order: { 1: 'Multiplication is correct.' },
		ab: [({ fieldReport }) => checkFirstProduct(fieldReport.correct)],
	} },
})
const exercises = [{ exerciseId: 'products', definition, component }] satisfies ExerciseCollection<undefined>
const check = () => fireEvent.click(screen.getByRole('button', { name: 'Submit and check' }))
const enter = (name: string, value: string) => fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } })
const integer = (value: string) => ({ type: 'Integer', value })
const initialState: StepExerciseState = {}

afterEach(cleanup)

it('splits the main problem and submits only the unsolved substeps, retaining their individual feedback', async () => {
	const tracked = { ...definition, processSoloAction: async (data: Parameters<typeof definition.processSoloAction>[0]) => {
		const result = await definition.processSoloAction(data)
		if (data.action.type === 'input') inputs.push(data.action.input)
		return result
	} }
	const inputs: unknown[] = []
	render(<LocalExerciseSession context={undefined} exercises={[{ ...exercises[0], definition: tracked }]} mode="demo" />, { wrapper: VirtualKeyboardProvider })
	await screen.findByRole('textbox', { name: 'Main answer' })
	enter('Main answer', '1')
	check()
	await screen.findByText('Your answer is too small.')
	fireEvent.click(screen.getByRole('button', { name: 'Solve this Step-Wise' }))
	await screen.findByRole('radio', { name: 'Multiplication' })
	expect(screen.queryByRole('textbox', { name: 'Main answer' })).toBeNull()
	fireEvent.click(screen.getByRole('radio', { name: 'Multiplication' }))
	check()
	await screen.findByRole('textbox', { name: 'First product' })
	await screen.findByText('Multiplication is correct.')
	enter('First product', '6')
	enter('Second product', '19')
	check()
	const first = await screen.findByRole('group', { name: 'First product' })
	expect(first.textContent).toBe('6')
	await screen.findByText('First product is correct.')
	const firstProductCheckCount = checkFirstProduct.mock.calls.length
	expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Second product' }).value).toBe('19')
	await screen.findByText('Your answer is too small.')
	enter('Second product', '20')
	check()
	const final = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Final answer' })
	expect(final.value).toBe('')
	expect(screen.getByText('First product is correct.')).toBeTruthy()
	expect(screen.getByRole('group', { name: 'First product' }).textContent).toBe('6')
	expect(screen.getByRole('group', { name: 'Second product' }).textContent).toBe('20')
	enter('Final answer', '26')
	check()
	await screen.findByRole('button', { name: 'Next exercise' })
	expect(checkFirstProduct).toHaveBeenCalledTimes(firstProductCheckCount)
	expect(inputs).toEqual([
		{ ans: integer('1') },
		{ order: { type: 'MultipleChoice', value: 1 } },
		{ ab: integer('6'), cd: integer('19') },
		{ cd: integer('20') },
		{ ans: integer('26') },
	])
})

it('allows a directly solved exercise to reveal all worked steps without registering duplicate answer fields', async () => {
	render(<LocalExerciseSession context={undefined} exercises={exercises} mode="demo" />, { wrapper: VirtualKeyboardProvider })
	await screen.findByRole('textbox', { name: 'Main answer' })
	expect(screen.getByText('Remember the order of operations.')).toBeTruthy()
	enter('Main answer', '26')
	check()
	await screen.findByRole('button', { name: 'Next exercise' })
	expect(screen.queryByText('Remember the order of operations.')).toBeNull()
	const reveal = screen.getByRole('button', { name: 'Solution' })
	expect(reveal.getAttribute('aria-expanded')).toBe('false')
	expect(screen.queryByText('Step 1')).toBeNull()
	firstStepSolution.mockClear()
	fireEvent.click(reveal)
	await screen.findByText('The products are 6 and 20.')
	expect(screen.getByText('Choose the first operation.')).toBeTruthy()
	expect(screen.getByText('Identify the operation that comes first.')).toBeTruthy()
	expect(firstStepSolution).toHaveBeenCalledWith(26)
	const solutions = screen.getAllByRole('button', { name: 'Solution' })
	expect(reveal.isConnected).toBe(false)
	expect(solutions).toHaveLength(3)
	expect(solutions.every(button => button.getAttribute('aria-expanded') === 'true' && !button.closest('[role="region"]'))).toBe(true)
	expect(solutions.every(button => Boolean(button.closest('.MuiCollapse-root')))).toBe(true)
	expect(screen.getByText('Step 1').closest('.MuiCollapse-root')).toBeTruthy()
	expect(document.activeElement).toBe(solutions[0])
	fireEvent.click(solutions[1])
	expect(solutions[1].getAttribute('aria-expanded')).toBe('false')
	expect(screen.getByRole('group', { name: 'Main answer' }).textContent).toBe('26')
	expect(screen.queryByRole('group', { name: 'Final answer' })).toBeNull()
})

it('carries a submitted answer forward into an editable field with independent feedback', async () => {
	const carryDefinition = buildStepExercise<Record<string, never>, { main: number, intermediate: number, final: number }>({
		metadata: createStepExerciseMetadata([undefined, undefined]),
		getSolution: () => ({ main: 6, intermediate: 6, final: 6 }),
		gradeInput: ({ input }, step) => {
			const fieldId = step === 1 ? 'intermediate' : step === 2 ? 'final' : 'main'
			const correct = input[fieldId] === 6
			return { correct, report: { [fieldId]: { correct } } }
		},
	})
	const carryComponent = createStepExerciseComponent(carryDefinition, {
		Problem: () => <StepInputArea><IntegerInput fieldId="main" label="Main answer" /></StepInputArea>,
		steps: [
			{ Problem: () => <StepInputArea><IntegerInput fieldId="intermediate" label="Intermediate answer" /></StepInputArea>, Solution: () => <p>The intermediate answer is 6.</p> },
			{ carryForward: { final: 'intermediate' }, Problem: () => <StepInputArea><IntegerInput fieldId="final" label="Final answer" /></StepInputArea>, Solution: () => <p>The final answer is 6.</p> },
		],
	})
	render(<LocalExerciseSession context={undefined} exercises={[{ exerciseId: 'carry', definition: carryDefinition, component: carryComponent }]} mode="demo" />, { wrapper: VirtualKeyboardProvider })
	await screen.findByRole('textbox', { name: 'Main answer' })
	fireEvent.click(screen.getByRole('button', { name: 'Solve this Step-Wise' }))
	await screen.findByRole('textbox', { name: 'Intermediate answer' })
	enter('Intermediate answer', '5')
	check()
	await waitFor(() => {
		expect((screen.getByRole('button', { name: 'Submit and check' }) as HTMLButtonElement).disabled).toBe(true)
		expect((screen.getByRole('button', { name: 'I give up this step' }) as HTMLButtonElement).disabled).toBe(false)
	})
	fireEvent.click(screen.getByRole('button', { name: 'I give up this step' }))
	await waitFor(() => expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Final answer' }).value).toBe('5'))
	expect(screen.getByRole('group', { name: 'Intermediate answer' }).textContent).toBe('5')
	enter('Final answer', '6')
	check()
	await screen.findByRole('button', { name: 'Next exercise' })
	expect(screen.getByRole('group', { name: 'Intermediate answer' }).textContent).toBe('5')
	expect(screen.getByRole('group', { name: 'Final answer' }).textContent).toBe('6')
})

it('waits to render the main problem and steps until the solution has been loaded', async () => {
	let releaseSolution!: () => void
	const pendingSolution = new Promise<void>(resolve => { releaseSolution = resolve })
	const getSolution = definition.getSolution!
	const delayedSolution = vi.spyOn(definition, 'getSolution').mockImplementation(async data => {
		await pendingSolution
		return getSolution(data)
	})
	try {
		render(<LocalExerciseSession context={undefined} exercises={exercises} mode="demo" />, { wrapper: VirtualKeyboardProvider })
		await screen.findByRole('status')
		expect(screen.queryByRole('textbox', { name: 'Main answer' })).toBeNull()
		expect(screen.queryByText('Step 1')).toBeNull()
		firstStepSolution.mockClear()
		await act(async () => releaseSolution())
		await screen.findByRole('textbox', { name: 'Main answer' })
		enter('Main answer', '26')
		check()
		await screen.findByRole('button', { name: 'Next exercise' })
		fireEvent.click(screen.getByRole('button', { name: 'Solution' }))
		await screen.findByText('Choose the first operation.')
		expect(firstStepSolution).toHaveBeenCalledWith(26)
		expect(delayedSolution).toHaveBeenCalledOnce()
	} finally {
		releaseSolution()
		delayedSolution.mockRestore()
	}
})

it('opens the step selection menu from the keyboard and identifies the current step', async () => {
	const select = vi.fn()
	render(<ExampleStepSelect step={1} count={3} pending={false} select={select} />)
	const button = screen.getByRole('button', { name: 'Example step' })
	expect(button.textContent).toContain('Try out step 1')
	fireEvent.keyDown(button, { key: 'ArrowDown' })
	const selected = await screen.findByRole('menuitemradio', { name: 'Try out step 1' })
	expect(selected.getAttribute('aria-checked')).toBe('true')
	expect(button.getAttribute('aria-expanded')).toBe('true')
	fireEvent.click(screen.getByRole('menuitemradio', { name: 'Try out step 2' }))
	expect(select).toHaveBeenCalledExactlyOnceWith(2)
	expect(button.getAttribute('aria-expanded')).toBe('false')
})

it('allows an example to reopen a completed step and keep its inputs and earlier feedback', async () => {
	render(<LocalExerciseSession context={undefined} exercises={exercises} mode="example" allowStateOverrides />, { wrapper: VirtualKeyboardProvider })
	await screen.findByRole('textbox', { name: 'Main answer' })
	fireEvent.click(screen.getByRole('button', { name: 'Example step' }))
	fireEvent.click(await screen.findByRole('menuitemradio', { name: 'Try out step 1' }))
	fireEvent.click(await screen.findByRole('radio', { name: 'Multiplication' }))
	check()
	await screen.findByRole('textbox', { name: 'First product' })
	const earlierChoice = screen.getByRole<HTMLInputElement>('radio', { name: 'Multiplication' })
	expect(earlierChoice.checked).toBe(true)
	fireEvent.click(screen.getAllByRole('button', { name: 'Solution' })[0])
	enter('First product', '6')
	enter('Second product', '20')
	check()
	await screen.findByRole('textbox', { name: 'Final answer' })
	enter('Final answer', '26')
	check()
	await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Submit and check' }).disabled).toBe(true))
	fireEvent.click(screen.getByRole('button', { name: 'Example step' }))
	fireEvent.click(await screen.findByRole('menuitemradio', { name: 'Try out step 2' }))
	expect((await screen.findByRole<HTMLInputElement>('textbox', { name: 'First product' })).value).toBe('6')
	expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Second product' }).value).toBe('20')
	await screen.findByText('First product is correct.')
	await screen.findByText('Multiplication is correct.')
	expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Multiplication' })).toBe(earlierChoice)
	expect(earlierChoice.checked).toBe(true)
	expect(screen.getAllByRole('button', { name: 'Solution' }).map(button => button.getAttribute('aria-expanded'))).toEqual(['true', 'false', 'false'])
	expect(screen.queryByRole('textbox', { name: 'Final answer' })).toBeNull()

	// Unsubmitted edits survive jumping forward, even when a later submission changes the history.
	enter('First product', '8')
	fireEvent.click(screen.getByRole('button', { name: 'Example step' }))
	fireEvent.click(await screen.findByRole('menuitemradio', { name: 'Try out step 3' }))
	await screen.findByRole('textbox', { name: 'Final answer' })
	expect(screen.getByRole('group', { name: 'First product' }).textContent).toBe('8')
	expect(screen.queryByText('First product is correct.')).toBeNull()
	enter('Final answer', '25')
	check()
	await screen.findByText('Your answer is too small.')
	expect(screen.getByRole('group', { name: 'First product' }).textContent).toBe('8')
	fireEvent.click(screen.getByRole('button', { name: 'Example step' }))
	fireEvent.click(await screen.findByRole('menuitemradio', { name: 'Try out step 2' }))
	expect((await screen.findByRole<HTMLInputElement>('textbox', { name: 'First product' })).value).toBe('8')
	enter('First product', '6')
	enter('Second product', '19')
	check()
	await screen.findByText('Your answer is too small.')
	expect((await screen.findByRole('group', { name: 'First product' })).textContent).toBe('6')
	enter('Second product', '20')
	check()
	expect((await screen.findByRole<HTMLInputElement>('textbox', { name: 'Final answer' })).value).toBe('')
	expect(screen.getByRole('group', { name: 'First product' }).textContent).toBe('6')
})

it.each([['Main answer', undefined], ['Final answer', 'Try out step 3']] as const)('allows resubmitting a completed example through %s', async (name, step) => {
	render(<LocalExerciseSession context={undefined} exercises={exercises} mode="example" allowStateOverrides />, { wrapper: VirtualKeyboardProvider })
	await screen.findByRole('textbox', { name: 'Main answer' })
	if (step) {
		fireEvent.click(screen.getByRole('button', { name: 'Example step' }))
		fireEvent.click(await screen.findByRole('menuitemradio', { name: step }))
		await screen.findByRole('textbox', { name })
	}
	const solutionButtons = screen.getAllByRole('button', { name: 'Solution' })
	expect(solutionButtons.map(button => button.getAttribute('aria-expanded'))).toEqual(['false', 'false', 'false'])
	fireEvent.click(solutionButtons[1])
	enter(name, '26')
	check()
	await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Submit and check' }).disabled).toBe(true))
	expect(screen.queryByRole('button', { name: 'Next exercise' })).toBeNull()
	expect(screen.getAllByRole('button', { name: 'Solution' }).map(button => button.getAttribute('aria-expanded'))).toEqual(['false', 'true', 'false'])
	expect(screen.getByRole<HTMLInputElement>('textbox', { name }).value).toBe('26')
	enter(name, '25')
	check()
	await screen.findByText('Your answer is too small.')
	expect(screen.getByRole<HTMLInputElement>('textbox', { name }).value).toBe('25')
	enter(name, '26')
	check()
	await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Submit and check' }).disabled).toBe(true))
	expect(screen.queryByRole('button', { name: 'Next exercise' })).toBeNull()
})

it('restores the dependency and earlier step states from the retained history', () => {
	const first = { done: true, solved: true } as const
	const result = getExampleStepOverride({
		mode: 'solo',
		initialState: {},
		history: [
			{ action: { type: 'overrideState' }, state: { split: true, step: 1, 1: {} } },
			{ action: { type: 'input', input: { order: integer('1') } }, state: { split: true, step: 2, 1: first, 2: {}, inputDependency: 'first' } },
			{ action: { type: 'input', input: { ab: integer('6') } }, state: { split: true, step: 3, 1: first, 2: first, 3: {}, inputDependency: 'second' } },
			{ action: { type: 'input', input: { ans: integer('26') } }, state: { split: true, step: 3, 1: first, 2: first, 3: first, done: true, inputDependency: 'third' } },
		],
	}, 2)
	expect(result).toEqual({ retainHistory: 3, state: { split: true, step: 2, 1: first, 2: {}, inputDependency: 'second' } })
})

it('restores partial submissions in inspection', async () => {
	const actions: InputExerciseAction[] = [
		{ type: 'giveUp' }, { type: 'giveUp' },
		{ type: 'input', input: { ab: integer('6'), cd: integer('19') } },
		{ type: 'input', input: { cd: integer('20') } },
	]
	let state = initialState
	const history: StepExerciseHistoryByMode['solo'][number][] = []
	for (const action of actions) {
		const result = await definition.processSoloAction({ parameters, state, action, context: undefined })
		state = result.state
		history.push({ ...result, action })
	}
	await act(async () => render(<ExerciseInspection context={undefined} exercises={exercises} attempt={{ id: 'products', exerciseId: 'products', mode: 'solo', parameters, initialState, history }} />, { wrapper: VirtualKeyboardProvider }))
	expect((await screen.findByRole('group', { name: 'First product' })).textContent).toBe('6')
	expect(screen.getByRole('group', { name: 'Second product' }).textContent).toBe('20')
	expect(screen.queryByRole('button', { name: 'Submit and check' })).toBeNull()
})

it('adopts the earlier group history but submits only the remaining substep', async () => {
	const history: StepExerciseHistoryByMode['group'][number][] = []
	let state = initialState
	const add = async (alice: InputExerciseAction, bob: InputExerciseAction) => {
		const actions = [{ userId: 'alice', action: alice }, { userId: 'bob', action: bob }]
		const result = await definition.processGroupActions({ parameters, state, actions, context: undefined })
		state = result.state
		history.push({ ...result, actions })
	}
	await add({ type: 'giveUp' }, { type: 'giveUp' })
	await add({ type: 'input', input: { order: { type: 'MultipleChoice', value: 0 } } }, { type: 'input', input: { order: { type: 'MultipleChoice', value: 1 } } })
	await add({ type: 'input', input: { ab: integer('5'), cd: integer('18') } }, { type: 'input', input: { ab: integer('6'), cd: integer('19') } })
	const alice = { type: 'input', input: { cd: integer('18') } } as const
	const bob = { type: 'input', input: { cd: integer('20') } } as const
	const onSubmitAction = vi.fn()
	const session = (pending = true) => <ConnectedExerciseSession context={undefined} participantId="alice" exercises={exercises}
		attempt={{ id: 'products', exerciseId: 'products', mode: 'group', parameters, initialState, history: pending ? [...history, { actions: [{ userId: 'alice', action: alice }, { userId: 'bob', action: bob }] }] : history }}
		onSubmitAction={onSubmitAction} group={{ members: [{ name: 'Alice', userId: 'alice', active: true }, { name: 'Bob', userId: 'bob', active: true }], canResolveEvent: true }} />
	const { rerender } = await act(async () => render(session(), { wrapper: VirtualKeyboardProvider }))
	expect((await screen.findByRole('group', { name: 'First product' })).textContent).toBe('5')
	fireEvent.click(screen.getAllByRole('button', { name: 'View submission' })[1])
	await waitFor(() => expect(screen.getByRole('group', { name: 'First product' }).textContent).toBe('6'))
	expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Second product' }).value).toBe('20')
	await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Submit the same' })))
	expect(onSubmitAction).toHaveBeenCalledWith(expect.objectContaining({ action: { ...bob, adoptUserHistory: 'bob' } }))
	await add({ ...bob, adoptUserHistory: 'bob' }, bob)
	rerender(session(false))
	await screen.findByRole('textbox', { name: 'Final answer' })
	expect(screen.getByRole('group', { name: 'First product' }).textContent).toBe('6')
	expect(screen.getByRole('group', { name: 'Second product' }).textContent).toBe('20')
})

it('reconstructs the solution associated with each historical report and shares the solution cache', async () => {
	const getStaticSolution = vi.fn(() => ({}))
	const getSolution = vi.fn(({ inputDependency }: { inputDependency: number | undefined }) => ({ a: inputDependency ?? 0, b: inputDependency ?? 0 }))
	const checkA = vi.fn((step: number, answer: number) => `Step ${step} solution: ${answer}`)
	const dependent = buildStepExercise<Record<string, never>, { a: number, b: number }, number>({
		metadata: createStepExerciseMetadata([undefined, undefined]),
		getStaticSolution, getSolution, updateInputDependency: ({ previousInputDependency }) => previousInputDependency,
		gradeInput: () => true,
	})
	const dependentComponent = createStepExerciseComponent(dependent, {
		Problem: () => null,
		steps: [
			{ Problem: () => <StepInputArea><IntegerInput fieldId="a" label="A" /></StepInputArea>, Solution: ({ solution }) => <p>Use {solution?.a} for A.</p> },
			{ Problem: () => <StepInputArea><IntegerInput fieldId="b" label="B" /></StepInputArea>, Solution: ({ solution }) => <p>Use {solution?.b} for B.</p> },
		],
		feedback: { fields: {
			a: [({ solution, step }) => checkA(step, solution.a)],
			b: [({ solution, step }) => `Step ${step} solution: ${solution.b}`],
		} },
	})
	const inspection = (historyIndex?: number) => <ExerciseInspection context={undefined} historyIndex={historyIndex} exercises={[{ exerciseId: 'dependent', definition: dependent, component: dependentComponent }]}
		attempt={{ id: 'dependent', exerciseId: 'dependent', mode: 'solo', parameters: {}, initialState: {}, history: [
			{ action: { type: 'giveUp' }, state: { split: true, step: 1, 1: {} } },
			{ action: { type: 'input', input: { a: integer('1') } }, state: { split: true, step: 2, 1: { solved: true, done: true }, 2: {}, inputDependency: 1 }, report: { a: { correct: true } } },
			{ action: { type: 'input', input: { b: integer('2') } }, state: { split: true, step: 2, 1: { solved: true, done: true }, 2: { solved: true, done: true }, done: true, inputDependency: 2 }, report: { b: { correct: true } } },
		] }} />
	const { rerender } = await act(async () => render(inspection(1), { wrapper: VirtualKeyboardProvider }))
	await screen.findByText('Step 1 solution: 1')
	expect(checkA).toHaveBeenCalledOnce()
	await act(async () => rerender(inspection()))
	await screen.findByText('Step 2 solution: 2')
	expect(screen.getByText('Step 1 solution: 1')).toBeTruthy()
	expect(checkA).toHaveBeenCalledOnce()
	expect(getStaticSolution).toHaveBeenCalledOnce()
	expect(getSolution).toHaveBeenCalledTimes(2)
})
