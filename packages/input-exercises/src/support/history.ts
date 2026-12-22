import type { PlainDataObject } from '@step-wise/js-utils'
import { type BaseExerciseInstanceByMode, type ExerciseMode, type ExerciseState, type GroupExerciseEvent, type SoloExerciseEvent, type SoloExerciseInstance, type StateOverrideAction, throwUnsupportedExerciseMode } from '@step-wise/exercise-definition'
import type { InputValueMap } from '@step-wise/input-interpretation'

import type { InputExerciseAction, InputExerciseInput, InputExerciseValueOperations } from '../InputExercise/types.ts'
import type { GroupInputExerciseReport, InputExerciseReport } from '../report/index.ts'

export type InputExerciseInstanceByMode<TState extends ExerciseState = ExerciseState> = {
	[Mode in ExerciseMode]: BaseExerciseInstanceByMode<
		InputExerciseAction,
		TState,
		PlainDataObject,
		Mode extends 'solo' ? InputExerciseReport : GroupInputExerciseReport
	>[Mode]
}
export type InputExerciseInstance<TState extends ExerciseState = ExerciseState> = InputExerciseInstanceByMode<TState>[ExerciseMode]

// Define the entries needed by history-inspecting functions, including local solo state override checkpoints.
export type InputExerciseHistoryData<TState extends ExerciseState = ExerciseState> =
	| Pick<SoloExerciseInstance<InputExerciseAction | StateOverrideAction, TState, PlainDataObject, InputExerciseReport>, 'mode' | 'initialState' | 'history'>
	| Pick<InputExerciseInstanceByMode<TState>['group'], 'mode' | 'initialState' | 'history'>

type InputAction = Extract<InputExerciseAction, { type: 'input' }>

export type LastInputEventMatch<TState extends ExerciseState = ExerciseState> = {
	mode: 'solo'
	eventIndex: number
	event: SoloExerciseEvent<InputExerciseAction | StateOverrideAction, TState, InputExerciseReport>
	action: InputAction
} | {
	mode: 'group'
	eventIndex: number
	event: GroupExerciseEvent<InputExerciseAction, TState, GroupInputExerciseReport>
	action: InputAction
	userId: string
}

export type LastInputOptions = {
	resolvedOnly?: boolean
}

// Get the last history event containing input from the user. For group exercises, this may be unresolved unless resolvedOnly is true.
export function getLastInputEvent<TState extends ExerciseState = ExerciseState>(instance: InputExerciseHistoryData<TState>, userId?: string, options: LastInputOptions = {}): LastInputEventMatch<TState> | undefined {
	const { mode } = instance
	const { resolvedOnly = false } = options

	switch (mode) {
		case 'solo': {
			for (let index = instance.history.length - 1; index >= 0; index--) {
				const event = instance.history[index]
				const { action } = event
				if (action.type === 'input') return { mode, eventIndex: index, event, action }
			}
			return undefined
		}

		case 'group': {
			if (userId === undefined) throw new TypeError(`A userId is required when retrieving input from a group exercise history.`)
			let historyUserId = userId
			for (let index = instance.history.length - 1; index >= 0; index--) {
				const event = instance.history[index]
				const action = event.actions.find(userAction => userAction.userId === historyUserId)?.action
				if (action?.type !== 'input') continue
				if (!resolvedOnly || 'state' in event) return { mode, eventIndex: index, event, action, userId: historyUserId }
				historyUserId = action.adoptUserHistory ?? historyUserId
			}
			return undefined
		}

		default:
			return throwUnsupportedExerciseMode(mode)
	}
}

// Get the last given raw input from the user.
export function getLastRawInput(instance: InputExerciseHistoryData, userId?: string, options: LastInputOptions = {}): InputValueMap | undefined {
	return getLastInputEvent(instance, userId, options)?.action.input
}

export type AccumulatedInputOptions = LastInputOptions & {
	throughEventIndex?: number
}

// Combine a user's input actions through the requested history event. Later values overwrite earlier values with the same field ID.
export function getAccumulatedRawInput(instance: InputExerciseHistoryData, userId?: string, options: AccumulatedInputOptions = {}): InputValueMap | undefined {
	const { mode } = instance
	const { resolvedOnly = false, throughEventIndex = instance.history.length - 1 } = options
	const lastIndex = Math.min(throughEventIndex, instance.history.length - 1)

	// Set up accumulators.
	const input: InputValueMap = {}
	let hasInput = false
	const addInput = (action: InputExerciseAction | StateOverrideAction | undefined) => {
		if (action?.type !== 'input') return
		Object.assign(input, action.input)
		hasInput = true
	}

	// Depending on the mode, walk through the actions and add respective inputs.
	switch (mode) {
		case 'solo':
			for (let index = 0; index <= lastIndex; index++) addInput(instance.history[index].action)
			break

		case 'group':
			if (userId === undefined) throw new TypeError(`A userId is required when retrieving input from a group exercise history.`)
			let historyUserId = userId
			for (let index = lastIndex; index >= 0; index--) {
				const event = instance.history[index]
				const action = event.actions.find(userAction => userAction.userId === historyUserId)?.action
				if (action?.type !== 'input') continue
				if (!resolvedOnly || 'state' in event) {
					Object.entries(action.input).forEach(([id, value]) => {
						if (!(id in input)) input[id] = value
					})
					hasInput = true
				}
				historyUserId = action.adoptUserHistory ?? historyUserId
			}
			break

		default:
			return throwUnsupportedExerciseMode(mode)
	}

	return hasInput ? input : undefined
}

// Combine reports belonging to a user's resolved input actions. Later values overwrite earlier values with the same key.
export function getAccumulatedReport(instance: InputExerciseHistoryData, userId?: string, options: Pick<AccumulatedInputOptions, 'throughEventIndex'> = {}): InputExerciseReport | undefined {
	const { mode } = instance
	const { throughEventIndex = instance.history.length - 1 } = options
	const lastIndex = Math.min(throughEventIndex, instance.history.length - 1)
	const report: InputExerciseReport = {}
	let hasReport = false

	switch (mode) {
		case 'solo':
			for (let index = 0; index <= lastIndex; index++) {
				const event = instance.history[index]
				if (event.action.type !== 'input' || event.report === undefined) continue
				Object.assign(report, event.report)
				hasReport = true
			}
			break

		case 'group': {
			if (userId === undefined) throw new TypeError(`A userId is required when retrieving a report from a group exercise history.`)
			let historyUserId = userId
			for (let index = lastIndex; index >= 0; index--) {
				const event = instance.history[index]
				const action = event.actions.find(userAction => userAction.userId === historyUserId)?.action
				if (action?.type !== 'input') continue
				if ('state' in event) {
					const eventReport = event.report?.[historyUserId]
					if (eventReport !== undefined) {
						Object.entries(eventReport).forEach(([key, value]) => {
							if (!(key in report)) report[key] = value
						})
						hasReport = true
					}
				}
				historyUserId = action.adoptUserHistory ?? historyUserId
			}
			break
		}

		default:
			return throwUnsupportedExerciseMode(mode)
	}

	return hasReport ? report : undefined
}

// Combine and interpret a user's input actions through the requested history event.
export function getAccumulatedInput(exercise: { valueOperations: InputExerciseValueOperations }, instance: InputExerciseHistoryData, userId?: string, options: AccumulatedInputOptions = {}): InputExerciseInput | undefined {
	const rawInput = getAccumulatedRawInput(instance, userId, options)
	return rawInput === undefined ? undefined : exercise.valueOperations.interpretInput(rawInput)
}

// Get the last given input from the user and interpret all its values.
export function getLastInput(exercise: { valueOperations: InputExerciseValueOperations }, instance: InputExerciseHistoryData, userId?: string, options: LastInputOptions = {}): InputExerciseInput | undefined {
	const rawInput = getLastRawInput(instance, userId, options)
	return rawInput === undefined ? undefined : exercise.valueOperations.interpretInput(rawInput)
}

// Check if a user has made a previous input at the given step.
export function hasPreviousInput(instance: InputExerciseHistoryData, userId?: string): boolean {
	return getLastRawInput(instance, userId) !== undefined
}
