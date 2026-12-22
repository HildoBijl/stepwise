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

function getDependency(event: StepInputEvent): unknown {
	if (!('state' in event.event)) return undefined
	return event.mode === 'solo' ? event.event.state.inputDependency : event.event.state.inputDependencies?.[event.userId]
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

	// Retain the solutions for earlier input dependencies when new submissions arrive.
	const [historical, setHistorical] = useState<{ loader: typeof loadSolutionForDependency, solutions: Map<string | undefined, TSolution | undefined> }>()
	const historicalSolutions = historical && historical.loader === loadSolutionForDependency ? historical.solutions : undefined
	useEffect(() => {
		if (!needsHistoricalSolutions || !loadSolutionForDependency) return
		const missing = new Map<string | undefined, unknown>()
		for (const event of events) {
			if (!('state' in event.event) || !getReport(event)) continue
			const dependency = getDependency(event)
			const key = JSON.stringify(dependency)
			if (!historicalSolutions?.has(key)) missing.set(key, dependency)
		}
		if (missing.size === 0) return
		let active = true
		void Promise.all(Array.from(missing, ([key, dependency]) => loadSolutionForDependency(dependency).then(solution => [key, solution as TSolution | undefined] as const, () => [key, undefined] as const))).then(results => {
			if (active) setHistorical({ loader: loadSolutionForDependency, solutions: new Map([...(historicalSolutions ?? []), ...results]) })
		})
		return () => { active = false }
	}, [events, needsHistoricalSolutions, loadSolutionForDependency, historicalSolutions])

	// Set up a handler that resolves feedback for an event, while keeping feedback from earlier events.
	const resolveEventFeedback = useMemo(() => {
		const cache = new WeakMap<StepInputEvent, Map<TSolution | undefined, GradingFeedbackSnapshot>>()
		return (event: StepInputEvent, solution: TSolution | undefined): GradingFeedbackSnapshot => {
			// Retrieve cached feedback.
			let feedbackBySolution = cache.get(event)
			if (!feedbackBySolution) {
				feedbackBySolution = new Map()
				cache.set(event, feedbackBySolution)
			}
			const cached = feedbackBySolution.get(solution)
			if (cached) return cached

			// Gather all data and call the feedback function.
			const report = getReport(event)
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
			feedbackBySolution.set(solution, snapshot)
			return snapshot
		}
	}, [definition, parameters, options, strictFeedback, valueOperations, loadSolutionForDependency])

	// Based on the list of solutions, apply feedback to every step based on its report.
	return useMemo(() => {
		const snapshots = new Map<number, GradingFeedbackSnapshot>()

		// Walk through the events, updating feedback as we go.
		let inputValues: InputValueMap = {}
		let previousStep = 0
		for (const event of events) {
			if (!('state' in event.event)) continue

			// Accumulate the input (start anew when splitting) and retrieve the feedback for this submission.
			if (event.step > 0 && previousStep === 0) inputValues = {}
			inputValues = { ...inputValues, ...event.action.input }
			previousStep = event.step
			const solution = needsHistoricalSolutions ? historicalSolutions?.get(JSON.stringify(getDependency(event))) : options?.fields ? currentSolution : undefined
			const snapshot = resolveEventFeedback(event, solution)

			// Keep feedback for completed substeps and replace feedback for submitted fields.
			const feedback = { ...snapshots.get(event.step)?.feedback }
			for (const id of Object.keys(event.action.input)) delete feedback[id]
			snapshots.set(event.step, { inputValues, feedback: { ...feedback, ...snapshot.feedback } })
		}
		return snapshots
	}, [events, options, currentSolution, historicalSolutions, needsHistoricalSolutions, resolveEventFeedback])
}
