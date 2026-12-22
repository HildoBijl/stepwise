import { ensureInteger } from '@step-wise/js-utils'
import { throwUnsupportedExerciseMode } from '@step-wise/exercise-definition'
import type { InputValueMap } from '@step-wise/input-interpretation'

import type { InputExerciseInput, InputExerciseValueOperations } from '../InputExercise/types.ts'
import type { InputExerciseHistoryData, LastInputEventMatch, LastInputOptions } from '../support/history.ts'

import type { StepExerciseState } from './types.ts'

// Get the step which this exercise's state is at.
export function getCurrentStep(state: StepExerciseState | Record<string, never>): number {
	return 'step' in state && typeof state.step === 'number' ? state.step : 0
}

// Get the last given raw input from the user at the given step.
export function getLastRawInputAtStep(instance: InputExerciseHistoryData<StepExerciseState>, step: number, userId?: string, options: LastInputOptions = {}): InputValueMap | undefined {
	step = ensureInteger(step, { nonNegative: true })
	return getStepInputEvents(instance, userId, options).findLast(event => event.step === step)?.action.input
}

// Helper function to get the input events in chronological order, with added step information.
export type StepInputEvent = LastInputEventMatch<StepExerciseState> & { step: number }
export function getStepInputEvents(instance: InputExerciseHistoryData<StepExerciseState>, userId?: string, { resolvedOnly = false }: LastInputOptions = {}): StepInputEvent[] {
	const events: StepInputEvent[] = []
	const { mode } = instance
	switch (mode) {

		// For solo events, determine the step based on the previous state.
		case 'solo': {
			for (let eventIndex = 0; eventIndex < instance.history.length; eventIndex++) {
				const event = instance.history[eventIndex]
				if (event.action.type !== 'input') continue
				events.push({ mode, eventIndex, event, action: event.action, step: getCurrentStep(getStateBeforeEvent(instance, eventIndex)) })
			}
			return events
		}

		// For group events, also follow copies from other users by traversing the history backwards.
		case 'group': {
			if (userId === undefined) throw new TypeError('A userId is required when retrieving input from a group exercise history.')
			let historyUserId = userId
			for (let eventIndex = instance.history.length - 1; eventIndex >= 0; eventIndex--) {
				const event = instance.history[eventIndex]
				const action = event.actions.find(item => item.userId === historyUserId)?.action
				if (action?.type !== 'input') continue
				if (!resolvedOnly || 'state' in event) events.push({ mode, eventIndex, event, action, userId: historyUserId, step: getCurrentStep(getStateBeforeEvent(instance, eventIndex)) })
				historyUserId = action.adoptUserHistory ?? historyUserId
			}
			return events.reverse()
		}

		default:
			return throwUnsupportedExerciseMode(mode)
	}
}

// Get the last given input from the user at the given step and interpret all its values.
export function getLastInputAtStep(exercise: { valueOperations: InputExerciseValueOperations }, instance: InputExerciseHistoryData<StepExerciseState>, step: number, userId?: string, options: LastInputOptions = {}): InputExerciseInput | undefined {
	const rawInput = getLastRawInputAtStep(instance, step, userId, options)
	return rawInput === undefined ? undefined : exercise.valueOperations.interpretInput(rawInput)
}

function getStateBeforeEvent(instance: InputExerciseHistoryData<StepExerciseState>, eventIndex: number): StepExerciseState {
	if (eventIndex === 0) return instance.initialState
	const previousEvent = instance.history[eventIndex - 1]
	if (!('state' in previousEvent)) throw new Error(`Cannot determine the state before an event because the preceding event is unresolved.`)
	return previousEvent.state
}

// Check if a user has made a previous input at the given step.
export function hasPreviousInputAtStep(instance: InputExerciseHistoryData<StepExerciseState>, step: number, userId?: string): boolean {
	return getLastRawInputAtStep(instance, step, userId) !== undefined
}
