import { type InputExerciseHistoryData, type LastInputOptions, type StepExerciseState, type StepInputEvent, getCurrentStep, getStepInputEvents } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'

// Retrieve the history for the selected participant.
export function getStepHistory(history: InputExerciseHistoryData<StepExerciseState>, userId?: string, options?: LastInputOptions): StepInputEvent[] {
	if (history.mode === 'group' && userId === undefined) return []
	return getStepInputEvents(history, userId, options)
}

// Reconstruct the visible answers from the input.
export function getStepInputValues(events: readonly StepInputEvent[], currentStep: number, steps: readonly { carryForward?: Readonly<Record<string, string>> }[] = []): InputValueMap {
	// Find relevant events. Exclude the main step after the exercise has been split.
	const visibleEvents = events.filter(({ step }) => currentStep === 0 ? step === 0 : step > 0 && step <= currentStep)

	// Reconstruct the input values based on the input. If there is a carry-forward, apply it (without overriding any potentially existing values).
	const inputValues: InputValueMap = {}
	let nextStep = 1
	function carryForwardThrough(step: number) {
		while (nextStep <= step) {
			const fields = steps[nextStep - 1]?.carryForward ?? {}
			for (const [target, source] of Object.entries(fields)) {
				const value = inputValues[source]
				if (value !== undefined && !Object.hasOwn(inputValues, target)) inputValues[target] = value
			}
			nextStep++
		}
	}
	for (const event of visibleEvents) {
		carryForwardThrough(event.step)
		Object.assign(inputValues, event.action.input)
	}
	carryForwardThrough(currentStep)
	return inputValues
}

// Reopen a step while preserving the previous steps and the dependency associated with the retained inputs.
export function reopenExampleStep(state: StepExerciseState, step: number): StepExerciseState {
	const { attempted, inputDependency } = state
	const retained = { ...(attempted && { attempted }), ...(inputDependency !== undefined && { inputDependency }) }
	if (step === 0) return retained
	const earlierSteps = Object.fromEntries(Object.entries(state).filter(([key]) => /^\d+$/.test(key) && Number(key) < step))
	return { ...retained, ...earlierSteps, split: true, step, [step]: {} }
}

// Retain the history through the requested step, including its inputs and reports.
export function getExampleStepOverride(history: Extract<InputExerciseHistoryData<StepExerciseState>, { mode: 'solo' }>, step: number): { state: StepExerciseState, retainHistory: number } {
	let state = history.initialState
	let retainHistory = 0
	for (const event of history.history) {
		const eventStep = event.action.type === 'overrideState' ? getCurrentStep(event.state) : getCurrentStep(state)
		if (eventStep > step) break
		state = event.state
		retainHistory++
	}
	return { state: reopenExampleStep(state, step), retainHistory }
}
