import { type InputExerciseHistoryData, type LastInputOptions, type StepExerciseState, type StepInputEvent, getStepInputEvents } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'

type ExampleSelection = { eventIndex: number, step: number }

// Example navigation discards work at and after the selected step.
export function getStepHistory(history: InputExerciseHistoryData<StepExerciseState>, userId?: string, selections: readonly ExampleSelection[] = [], options?: LastInputOptions): StepInputEvent[] {
	if (history.mode === 'group' && userId === undefined) return []
	return getStepInputEvents(history, userId, options).filter(event => !selections.some(selection => selection.eventIndex > event.eventIndex && selection.step <= event.step))
}

// Reconstruct the visible answers, excluding the main problem once it has been split.
export function getStepInputValues(events: readonly StepInputEvent[], currentStep: number): InputValueMap {
	const visibleEvents = events.filter(({ step }) => currentStep === 0 ? step === 0 : step > 0 && step <= currentStep)
	return Object.assign({}, ...visibleEvents.map(event => event.action.input))
}
