import { useEffect, useMemo, useState } from 'react'

import type { GradingFeedbackSnapshot } from '@step-wise/input-components'
import type { InputExerciseReport, InputExerciseParameters, InputExerciseSolution, StepExercise, StepInputEvent } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'

import type { FeedbackOptions } from '../feedback/types.ts'
import { resolveGradingFeedback } from '../feedback/resolveGradingFeedback.ts'
import { useInputExerciseData } from '../inputExercise/index.ts'

import type { StepFeedbackData } from './types.ts'

// Get the report for a given step input event, either for solo or group mode.
function getReport(event: StepInputEvent): InputExerciseReport | undefined {
	if (event.mode === 'solo') return event.event.report
	return 'state' in event.event ? event.event.report?.[event.userId] : undefined
}

// Get the feedback for each step in the history of the exercise. Use the correct solution object (upon input dependencies) for each step.
export function useStepFeedback<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext, TFeedbackSolution>(
	definition: StepExercise<TParameters, TSolution, TDependency, TContext>,
	parameters: TParameters,
	events: readonly StepInputEvent[],
	options: FeedbackOptions<StepFeedbackData<TParameters, TFeedbackSolution>> | undefined,
	currentSolution: TSolution | undefined,
	strictFeedback: boolean,
): ReadonlyMap<number, GradingFeedbackSnapshot> {
	// Load in required data.
	const { valueOperations } = definition
	const { loadSolutionForDependency } = useInputExerciseData()
	const needsHistoricalSolutions = Boolean(definition.updateInputDependency && definition.getSolution && options?.fields)
	
	// Track the solutions per history event. If the list of events changes, update this list of solutions too.
	const [historical, setHistorical] = useState<{ events: readonly StepInputEvent[], loader: typeof loadSolutionForDependency, solutions: Map<number, TSolution | undefined> }>()
	useEffect(() => {
		if (!needsHistoricalSolutions || !loadSolutionForDependency) return
		let active = true
		void Promise.all(events.flatMap(event => {
			if (!('state' in event.event) || !getReport(event)) return []
			const state = event.event.state
			const dependency = event.mode === 'solo' ? state.inputDependency : state.inputDependencies?.[event.userId]
			return [loadSolutionForDependency(dependency).then(solution => [event.eventIndex, solution as TSolution | undefined] as const, () => [event.eventIndex, undefined] as const)]
		})).then(results => {
			if (active) setHistorical({ events, loader: loadSolutionForDependency, solutions: new Map(results) })
		})
		return () => { active = false }
	}, [events, needsHistoricalSolutions, loadSolutionForDependency])

	// Based on the list of solutions, apply feedback to every step based on its report.
	return useMemo(() => {
		const snapshots = new Map<number, GradingFeedbackSnapshot>()
		const historicalSolutions = historical?.events === events && historical.loader === loadSolutionForDependency ? historical.solutions : undefined

		// Walk through the events, updating feedback as we go.
		let inputValues: InputValueMap = {}
		let previousStep = 0
		for (const event of events) {
			if (!('state' in event.event)) continue

			// Accumulate the input (start anew when splitting), gather the report and get the current solution.
			if (event.step > 0 && previousStep === 0) inputValues = {}
			inputValues = { ...inputValues, ...event.action.input }
			const report = getReport(event)
			previousStep = event.step
			const solution = needsHistoricalSolutions ? historicalSolutions?.get(event.eventIndex) : currentSolution

			// Gather all data and call the feedback function.
			const checkData = report && options?.fields && (!definition.getSolution || solution !== undefined) ? {
				parameters,
				step: event.step,
				inputValues: event.action.input,
				input: valueOperations.interpretInput(event.action.input),
				solution: solution as TFeedbackSolution,
				report,
				correct: Object.values(report).every(entry => entry.correct),
			} : undefined
			const snapshot = resolveGradingFeedback(event.action.input, report, options, checkData, strictFeedback)
			
			// Keep feedback for completed substeps and replace feedback for submitted fields.
			const feedback = { ...snapshots.get(event.step)?.feedback }
			for (const id of Object.keys(event.action.input)) delete feedback[id]
			snapshots.set(event.step, { inputValues, feedback: { ...feedback, ...snapshot.feedback } })
		}
		return snapshots
	}, [definition, parameters, events, options, currentSolution, strictFeedback, historical, needsHistoricalSolutions, valueOperations, loadSolutionForDependency])
}
