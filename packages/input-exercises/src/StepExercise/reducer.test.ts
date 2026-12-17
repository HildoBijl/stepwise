import { describe, expect, it, vi } from 'vitest'

import { buildStepExercise } from './reducer.ts'
import { createStepExerciseMetadata } from './preprocessing.ts'
import type { StepExerciseSplitState, StepExerciseSteps } from './types.ts'

const rawInput = (answer: number) => ({ answer: { type: 'Integer', value: `${answer}` } })

function buildExercise(steps: StepExerciseSteps = ['step-one', 'step-two']) {
	return buildStepExercise({
		metadata: createStepExerciseMetadata([...steps]),
		generateParameters: () => ({ answer: 0 }),
		gradeInput: ({ input }, step, substep = 0) => input.answer === (substep || step),
	})
}

describe('buildStepExercise', () => {
	it('solves the main problem directly', async () => {
		const exercise = buildExercise()
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		expect(await exercise.getInitialState({ parameters, context: undefined })).toEqual({})
		expect(await exercise.processSoloAction({ parameters, context: undefined, state: {}, action: { type: 'input', input: rawInput(0) } })).toEqual({
			state: { attempted: true, solved: true, done: true },
			report: {},
		})
	})

	it('splits on give-up and advances through ordinary steps', async () => {
		const exercise = buildExercise()
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		const split = await exercise.processSoloAction({ parameters, context: undefined, state: {}, action: { type: 'giveUp' } })
		expect(split).toEqual({ state: { split: true, step: 1, 1: {} } })

		const first = await exercise.processSoloAction({ parameters, context: undefined, state: split.state, action: { type: 'input', input: rawInput(1) } })
		expect(first).toMatchObject({ state: { split: true, step: 2, 1: { attempted: true, solved: true, done: true }, 2: {} }, report: {} })

		const second = await exercise.processSoloAction({ parameters, context: undefined, state: first.state, action: { type: 'input', input: rawInput(2) } })
		expect(second.state).toMatchObject({ done: true, 2: { attempted: true, solved: true, done: true } })
	})

	it('tracks incorrect attempts at the current step', async () => {
		const exercise = buildExercise()
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		const { state: splitState } = await exercise.processSoloAction({ parameters, context: undefined, state: {}, action: { type: 'giveUp' } })
		const { state } = await exercise.processSoloAction({ parameters, context: undefined, state: splitState, action: { type: 'input', input: rawInput(9) } })
		expect(state).toMatchObject({ step: 1, 1: { attempted: true } })
	})

	it('solves substeps in sequence without storing attempts per substep', async () => {
		const exercise = buildExercise([['sub-one', 'sub-two']] as const)
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		let { state } = await exercise.processSoloAction({ parameters, context: undefined, state: {}, action: { type: 'giveUp' } })
		const first = await exercise.processSoloAction({ parameters, context: undefined, state, action: { type: 'input', input: rawInput(1) } })
		expect(first.report).toEqual({})
		state = first.state
		expect(state).toMatchObject({ step: 1, 1: { attempted: true, 1: true } })
		expect((state as StepExerciseSplitState)['1']).not.toHaveProperty('2')

		state = (await exercise.processSoloAction({ parameters, context: undefined, state, action: { type: 'input', input: rawInput(2) } })).state
		expect(state).toMatchObject({ done: true, 1: { attempted: true, 1: true, 2: true, solved: true, done: true } })
	})

	it('reports only the substeps checked for each action', async () => {
		const exercise = buildStepExercise({
			metadata: createStepExerciseMetadata([['sub-one', 'sub-two']]),
			gradeInput: ({ input }, _step, substep) => {
				const correct = substep === 2 || input.answer === 1
				return { correct, report: { [`substep${substep}`]: { correct } } }
			},
		})
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		const splitState = (await exercise.processSoloAction({ parameters, context: undefined, state: {}, action: { type: 'giveUp' } })).state

		const first = await exercise.processSoloAction({ parameters, context: undefined, state: splitState, action: { type: 'input', input: rawInput(0) } })
		expect(first.report).toEqual({ substep1: { correct: false }, substep2: { correct: true } })
		const second = await exercise.processSoloAction({ parameters, context: undefined, state: first.state, action: { type: 'input', input: rawInput(1) } })
		expect(second.report).toEqual({ substep1: { correct: true } })
	})

	it('does not penalize giving up at a step after an attempt', async () => {
		const exercise = buildExercise(['step-one'])
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		const updateSkills = vi.fn()
		let { state } = await exercise.processSoloAction({ parameters, context: undefined, state: {}, action: { type: 'giveUp' }, updateSkills })
		state = (await exercise.processSoloAction({ parameters, context: undefined, state, action: { type: 'input', input: rawInput(9) }, updateSkills })).state
		updateSkills.mockClear()
		await exercise.processSoloAction({ parameters, context: undefined, state, action: { type: 'giveUp' }, updateSkills })
		expect(updateSkills).not.toHaveBeenCalled()
	})

	it('tracks group attempts per user', async () => {
		const exercise = buildExercise()
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		const { state } = await exercise.processGroupActions({ parameters, context: undefined, state: {}, actions: [
			{ userId: 'one', action: { type: 'input', input: rawInput(9) } },
			{ userId: 'two', action: { type: 'input', input: rawInput(9) } },
		] })
		expect(state).toEqual({ attemptedBy: ['one', 'two'] })
	})

	it('rejects empty group actions and invalid substeps', async () => {
		const exercise = buildExercise()
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		await expect(exercise.processGroupActions({ parameters, context: undefined, state: {}, actions: [] })).rejects.toThrow()
		expect(() => buildExercise([['only-one']] as never)).toThrow()
	})

	it('returns completed state unchanged', async () => {
		const exercise = buildExercise()
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		const state = { done: true } as const
		expect((await exercise.processSoloAction({ parameters, context: undefined, state, action: { type: 'input', input: rawInput(0) } })).state).toBe(state)
	})
	it('updates dependencies with the current step before checking its solution', async () => {
		const steps: number[] = []
		const exercise = buildStepExercise<{}, { answer: number }, number>({
			metadata: createStepExerciseMetadata(['step-one']),
			updateInputDependency: ({ previousInputDependency, input, step }) => {
				steps.push(step)
				return (previousInputDependency ?? 0) + Number(input.increment)
			},
			getSolution: ({ inputDependency }) => ({ answer: inputDependency! }),
			gradeInput: ({ input, inputDependency, solution }) => inputDependency === 2 && input.answer === solution?.answer,
		})
		const parameters = await exercise.generateParameters({ example: false, context: undefined })
		let state = await exercise.getInitialState({ parameters, context: undefined })
		state = (await exercise.processSoloAction({ parameters, context: undefined, state, action: { type: 'giveUp' } })).state
		state = (await exercise.processSoloAction({ parameters, context: undefined, state, action: { type: 'input', input: { increment: { type: 'Integer', value: '2' }, answer: { type: 'Integer', value: '2' } } } })).state

		expect(steps).toEqual([1])
		expect(state).toMatchObject({ inputDependency: 2, done: true })
	})
})
