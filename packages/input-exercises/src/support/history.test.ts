import { describe, expect, it } from 'vitest'

import { createInputExerciseValueOperations } from '../InputExercise/valueOperations.ts'

import { getAccumulatedReport, getLastInput, getLastInputEvent, getLastRawInput, hasPreviousInput } from './history.ts'

describe('input-exercise history', () => {
	const exercise = { valueOperations: createInputExerciseValueOperations() }
	const userId = 'user-1'
	const resolvedInput = { answer: { type: 'Text', value: 'resolved' } }
	const pendingInput = { answer: { type: 'Text', value: 'pending' } }

	const history = [
		{ state: {}, actions: [{ userId, action: { type: 'input', input: resolvedInput } }] },
		{ actions: [{ userId, action: { type: 'input', input: pendingInput } }] },
	] as const
	const instance = { mode: 'group', parameters: {}, initialState: {}, history } as const

	it('returns a pending group input when resolved input is not required', () => {
		expect(getLastRawInput(instance, userId)).toBe(pendingInput)
		expect(getLastInputEvent(instance, userId)).toEqual({
			mode: 'group',
			eventIndex: 1,
			event: history[1],
			action: history[1].actions[0].action,
			userId,
		})
	})

	it('skips a pending event when resolved input is required', () => {
		expect(getLastRawInput(instance, userId, { resolvedOnly: true })).toBe(resolvedInput)
		expect(getLastInputEvent(instance, userId, { resolvedOnly: true })?.eventIndex).toBe(0)
	})

	it('finds and interprets the last solo input while skipping other actions', () => {
		const input = { answer: { type: 'Integer', value: '4' } }
		const soloInstance = {
			mode: 'solo', initialState: {}, history: [
				{ action: { type: 'input', input }, state: {} },
				{ action: { type: 'giveUp' }, state: {} },
			],
		} as const

		expect(getLastRawInput(soloInstance)).toBe(input)
		expect(getLastInputEvent(soloInstance)).toEqual({ mode: 'solo', eventIndex: 0, event: soloInstance.history[0], action: soloInstance.history[0].action })
		expect(getLastInput(exercise, soloInstance)).toEqual({ answer: 4 })
		expect(hasPreviousInput(soloInstance)).toBe(true)
	})

	it('returns undefined when a user has no previous input', () => {
		const emptyInstance = { mode: 'solo', initialState: {}, history: [] } as const
		expect(getLastRawInput(emptyInstance)).toBeUndefined()
		expect(getLastInput(exercise, emptyInstance)).toBeUndefined()
		expect(hasPreviousInput(emptyInstance)).toBe(false)
	})

	it('selects the requested group user and requires a userId', () => {
		expect(getLastRawInput(instance, userId)).toBe(pendingInput)
		expect(getLastRawInput(instance, 'other-user')).toBeUndefined()
		expect(() => getLastRawInput(instance)).toThrow(TypeError)
		expect(() => hasPreviousInput(instance)).toThrow(TypeError)
	})

	it('combines reports from resolved solo input events while skipping other actions', () => {
		const soloInstance = {
			mode: 'solo', initialState: {}, history: [
				{ action: { type: 'input', input: resolvedInput }, state: {}, report: { answer: { correct: false }, retained: { correct: true } } },
				{ action: { type: 'giveUp' }, state: {} },
				{ action: { type: 'input', input: pendingInput }, state: {}, report: { answer: { correct: true } } },
			],
		} as const

		expect(getAccumulatedReport(soloInstance)).toEqual({ answer: { correct: true }, retained: { correct: true } })
		expect(getAccumulatedReport(soloInstance, undefined, { throughEventIndex: 0 })).toEqual({ answer: { correct: false }, retained: { correct: true } })
	})

	it('combines reports along an adopted group history branch', () => {
		const groupInstance = {
			mode: 'group', initialState: {}, history: [
				{
					state: {},
					actions: [{ userId: 'source', action: { type: 'input', input: resolvedInput } }],
					report: { source: { first: { correct: true }, shared: { correct: false } } },
				},
				{
					state: {},
					actions: [{ userId, action: { type: 'input', input: pendingInput, adoptUserHistory: 'source' } }],
					report: { [userId]: { second: { correct: true }, shared: { correct: true } } },
				},
			],
		} as const

		expect(getAccumulatedReport(groupInstance, userId)).toEqual({ first: { correct: true }, second: { correct: true }, shared: { correct: true } })
		expect(getLastInputEvent(groupInstance, userId, { resolvedOnly: true })?.userId).toBe(userId)
		expect(() => getAccumulatedReport(groupInstance)).toThrow(TypeError)
	})

	it('follows an adopted group history when skipping a pending input event', () => {
		const groupInstance = {
			mode: 'group', initialState: {}, history: [
				{ state: {}, actions: [{ userId: 'source', action: { type: 'input', input: resolvedInput } }] },
				{ actions: [{ userId, action: { type: 'input', input: pendingInput, adoptUserHistory: 'source' } }] },
			],
		} as const

		expect(getLastInputEvent(groupInstance, userId, { resolvedOnly: true })).toEqual({
			mode: 'group',
			eventIndex: 0,
			event: groupInstance.history[0],
			action: groupInstance.history[0].actions[0].action,
			userId: 'source',
		})
	})
})
