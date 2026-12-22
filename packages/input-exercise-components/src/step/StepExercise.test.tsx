// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { IntegerInput, MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { exercises as demoExercises } from '@step-wise/demo-exercises'
import { type ExerciseCollection, ConnectedExerciseSession, ExerciseInspection, LocalExerciseSession } from '@step-wise/exercise-manager'
import { VirtualKeyboardProvider } from '@step-wise/input-components'
import { type InputExerciseAction, type StepExerciseState, type StepExerciseHistoryByMode, buildStepExercise, createStepExerciseMetadata } from '@step-wise/input-exercises'

import { createStepExerciseComponent } from './createStepExerciseComponent.tsx'
import { StepInputArea, Substep } from './scope.tsx'

const parameters = { a: 2, b: 3, c: 4, d: 5, mapping: [0, 1] }
const original = demoExercises.stepExercises.summationAndMultiplication.exercises.summationAndMultiplication2
const definition = { ...original, generateParameters: () => parameters }
const component = createStepExerciseComponent(definition, {
	Problem: () => <StepInputArea><IntegerInput fieldId="ans" label="Main answer" /></StepInputArea>,
	steps: [
		{
			Problem: () => <StepInputArea><MultipleChoiceInput fieldId="order" choices={['Addition', 'Multiplication']} /></StepInputArea>,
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
		ab: [({ fieldReport }) => fieldReport.correct ? 'First product is correct.' : undefined],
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
	enter('Main answer', '26')
	check()
	await screen.findByRole('button', { name: 'Next exercise' })
	fireEvent.click(screen.getByRole('button', { name: 'Solution' }))
	await screen.findByText('The products are 6 and 20.')
	expect(screen.getByRole('group', { name: 'Main answer' }).textContent).toBe('26')
	expect(screen.queryByRole('group', { name: 'Final answer' })).toBeNull()
})

it('allows an example to select and retry a specific step', async () => {
	render(<LocalExerciseSession context={undefined} exercises={exercises} mode="example" allowStateOverrides />, { wrapper: VirtualKeyboardProvider })
	await screen.findByRole('textbox', { name: 'Main answer' })
	fireEvent.mouseDown(screen.getByRole('combobox'))
	fireEvent.click(await screen.findByRole('option', { name: 'Try out step 2' }))
	await screen.findByRole('textbox', { name: 'First product' })
	enter('First product', '6')
	enter('Second product', '20')
	check()
	await screen.findByRole('textbox', { name: 'Final answer' })
	fireEvent.mouseDown(screen.getByRole('combobox'))
	fireEvent.click(await screen.findByRole('option', { name: 'Try out step 2' }))
	await waitFor(() => expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'First product' }).value).toBe(''))
	expect(screen.queryByText('First product is correct.')).toBeNull()
	enter('First product', '6')
	fireEvent.mouseDown(screen.getByRole('combobox'))
	fireEvent.click(await screen.findByRole('option', { name: 'Try out step 3' }))
	const final = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Final answer' })
	expect(final.value).toBe('')
	expect(screen.queryByRole('group', { name: 'First product' })).toBeNull()
})

it('restores partial submissions in inspection', async () => {
	const actions: InputExerciseAction[] = [
		{ type: 'giveUp' }, { type: 'giveUp' },
		{ type: 'input', input: { ab: integer('6'), cd: integer('19') } },
		{ type: 'input', input: { cd: integer('20') } },
	]
	let state = initialState
	const history = []
	for (const action of actions) {
		const result = await definition.processSoloAction({ parameters, state, action, context: undefined })
		state = result.state
		history.push({ ...result, action })
	}
	render(<ExerciseInspection context={undefined} exercises={exercises} attempt={{ id: 'products', exerciseId: 'products', mode: 'solo', parameters, initialState, history }} />, { wrapper: VirtualKeyboardProvider })
	expect(screen.getByRole('group', { name: 'First product' }).textContent).toBe('6')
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
	const { rerender } = render(session(), { wrapper: VirtualKeyboardProvider })
	expect(screen.getByRole('group', { name: 'First product' }).textContent).toBe('5')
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
			a: [({ solution, step }) => `Step ${step} solution: ${solution.a}`],
			b: [({ solution, step }) => `Step ${step} solution: ${solution.b}`],
		} },
	})
	render(<ExerciseInspection context={undefined} exercises={[{ exerciseId: 'dependent', definition: dependent, component: dependentComponent }]}
		attempt={{ id: 'dependent', exerciseId: 'dependent', mode: 'solo', parameters: {}, initialState: {}, history: [
			{ action: { type: 'giveUp' }, state: { split: true, step: 1, 1: {} } },
			{ action: { type: 'input', input: { a: integer('1') } }, state: { split: true, step: 2, 1: { solved: true, done: true }, 2: {}, inputDependency: 1 }, report: { a: { correct: true } } },
			{ action: { type: 'input', input: { b: integer('2') } }, state: { split: true, step: 2, 1: { solved: true, done: true }, 2: { solved: true, done: true }, done: true, inputDependency: 2 }, report: { b: { correct: true } } },
		] }} />, { wrapper: VirtualKeyboardProvider })
	await screen.findByText('Step 1 solution: 1')
	await screen.findByText('Step 2 solution: 2')
	expect(getStaticSolution).toHaveBeenCalledOnce()
	expect(getSolution).toHaveBeenCalledTimes(2)
})
