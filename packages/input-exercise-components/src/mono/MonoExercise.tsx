import { type ComponentType, useMemo, useState } from 'react'
import { Button } from '@mui/material'

import type { ExerciseParameters } from '@step-wise/exercise-definition'
import { useExercise } from '@step-wise/exercise-manager'
import type { FieldGradingFeedback, GradingFeedbackSnapshot } from '@step-wise/input-components'
import { type InputExerciseAction, type InputExerciseHistoryData, type InputExerciseInput, type InputExerciseParameters, type InputExerciseReport, type InputExerciseSolution, type InputExerciseValueOperations, type MonoExercise as MonoExerciseDefinition, type MonoExerciseState, getLastInputEvent } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'
import { useReferencePreservingValue } from '@step-wise/react-utils'

import { ExerciseForm } from '../exerciseForm/index.ts'
import { SolutionProvider, useExerciseSolution } from '../solution/index.ts'

import { ExerciseActions } from './ExerciseActions.tsx'
import { messages } from './messages.tsx'

// The props given to the various parts of the Mono exercise.
export type MonoProblemProps<TParameters> = { parameters: TParameters, readOnly: boolean }
export type MonoSolutionProps<TParameters, TSolution> = { parameters: TParameters, solution: TSolution | undefined }

// The type of the feedback data that is passed to the getFeedback function, if provided.
export type MonoFeedbackData<TParameters, TSolution> = {
	parameters: TParameters
	inputValues: InputValueMap
	input: InputExerciseInput
	solution: TSolution | undefined
	report: InputExerciseReport | undefined
	correct: boolean | undefined
}

// The parameters that are needed to render a Mono exercise.
export type MonoExerciseContent<TParameters, TSolution> = {
	Problem: ComponentType<MonoProblemProps<TParameters>>
	Solution?: ComponentType<MonoSolutionProps<TParameters, TSolution>>
	getFeedback?: (data: MonoFeedbackData<TParameters, TSolution>) => GradingFeedbackSnapshot['feedback']
	allowInsertSolution?: boolean
}

// The props passed to the MonoExercise component.
export type MonoExerciseProps<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = MonoExerciseContent<TParameters, TSolution> & { definition: MonoExerciseDefinition<TParameters, TSolution, TDependency, TContext> }

// The MonoExercise component renders an exercise with a single step.
export function MonoExercise<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>({ definition, ...content }: MonoExerciseProps<TParameters, TSolution, TDependency, TContext>) {
	// Retrieve the raw exercise data.
	const { attempt, state, context, participantId } = useExercise<InputExerciseAction, MonoExerciseState, ExerciseParameters, InputExerciseReport, TContext>()

	// Determine the exercise parameters in domain value.
	const rawParameters = useReferencePreservingValue(attempt.parameters)
	const { valueOperations } = definition
	const parameters = useMemo(() => valueOperations.deserialize(rawParameters) as TParameters, [valueOperations, rawParameters])

	// Determine the current user's input dependency in domain value.
	const storedDependency = useReferencePreservingValue(attempt.mode === 'solo' ? state.inputDependency : participantId === undefined ? undefined : state.inputDependencies?.[participantId])
	const inputDependency = useMemo(() => storedDependency === undefined ? undefined : valueOperations.deserialize(storedDependency) as TDependency, [valueOperations, storedDependency])

	// Wrap the exercise with a solution provider.
	return <SolutionProvider definition={definition} parameters={parameters} inputDependency={inputDependency} context={context}>
		<MonoExerciseBody {...content} parameters={parameters} valueOperations={valueOperations} />
	</SolutionProvider>
}

// The props given to the MonoExercise body.
type MonoBodyProps<TParameters, TSolution> = MonoExerciseContent<TParameters, TSolution> & {
	parameters: TParameters
	valueOperations: InputExerciseValueOperations
}

// The inner part of the MonoExercise, where the actual components are rendered.
function MonoExerciseBody<TParameters, TSolution extends InputExerciseSolution>({ Problem, Solution, getFeedback, allowInsertSolution = false, parameters, valueOperations }: MonoBodyProps<TParameters, TSolution>) {
	// Load in the exercise data.
	const { attempt, state, mode, participantId, controls, pendingOperation, operationError } = useExercise<InputExerciseAction, MonoExerciseState>()
	const { submitAction } = controls

	// Determine various status properties about how to show the solution.
	const inspection = mode === 'inspection'
	const canSubmit = Boolean(submitAction && (attempt.mode === 'solo' || participantId !== undefined) && !state.done && !inspection)
	const readOnly = !canSubmit || pendingOperation !== undefined
	const canInsertSolution = allowInsertSolution && canSubmit

	// Determine whether or not to show the solution.
	const canViewSolution = Boolean(Solution && (inspection || mode === 'example' || state.done))
	const [solutionOpen, setSolutionOpen] = useState<boolean>()
	const showSolution = canViewSolution && (solutionOpen ?? Boolean(inspection || state.givenUp))

	// Load in the most recent graded input, and determine the corresponding report and whether or not the submission was correct.
	const canReadHistory = attempt.mode === 'solo' || participantId !== undefined
	const inputExerciseAttempt = attempt as InputExerciseHistoryData<MonoExerciseState>
	const lastInput = canReadHistory ? getLastInputEvent(inputExerciseAttempt, participantId) : undefined
	const gradedInput = canReadHistory ? getLastInputEvent(inputExerciseAttempt, participantId, { resolvedOnly: true }) : undefined
	const report = gradedInput?.mode === 'solo' ? gradedInput.event.report : gradedInput && 'state' in gradedInput.event ? gradedInput.event.report?.[gradedInput.userId] : undefined
	const correct = gradedInput?.mode === 'solo' ? Boolean(gradedInput.event.state.solved) : undefined

	// Extract the solution object when it's needed.
	const solution = useExerciseSolution<TSolution>(showSolution || canInsertSolution || Boolean(getFeedback && gradedInput))
	const solutionValue = solution.status === 'ready' ? solution.solution : undefined

	// Determine the most recent group event if we're in group mode.
	const groupEvent = attempt.mode === 'group' ? attempt.history.at(-1) : undefined
	const pendingGroupEvent = groupEvent && !('state' in groupEvent) ? groupEvent : undefined

	// Determine the feedback based on the last graded input.
	const gradedValues = gradedInput?.action.input
	const feedback = useMemo((): GradingFeedbackSnapshot | undefined => {
		if (!gradedValues) return undefined
		const fieldFeedback = getReportedFields(report, gradedValues)
		const customFieldFeedback = getFeedback && solution.status !== 'loading' ? getFeedback({ parameters, inputValues: gradedValues, input: valueOperations.interpretInput(gradedValues), solution: solutionValue, report, correct }) : undefined
		if (customFieldFeedback) {
			for (const [fieldId, feedback] of Object.entries(customFieldFeedback)) {
				if (feedback) fieldFeedback[fieldId] = { ...fieldFeedback[fieldId], ...feedback }
			}
		}
		return { inputValues: gradedValues, feedback: fieldFeedback }
	}, [gradedValues, getFeedback, parameters, valueOperations, solution.status, solutionValue, report, correct])

	// Render the MonoExercise.
	return <>
		<ExerciseForm valueOperations={valueOperations} initialInputValues={lastInput?.action.input} feedback={feedback}
			readOnly={readOnly} restoreInput={inspection} onSubmit={submitAction && (input => submitAction({ type: 'input', input }))}>
			<Problem parameters={parameters} readOnly={readOnly} />
			{canSubmit && <ExerciseActions
				pending={pendingOperation !== undefined}
				submitting={pendingOperation === 'submitAction'}
				giveUp={() => void submitAction?.({ type: 'giveUp' })}
				cancelAction={pendingGroupEvent?.actions.some(action => action.userId === participantId) ? controls.cancelAction : undefined}
				resolveEvent={pendingGroupEvent ? controls.resolveEvent : undefined}
				solution={canInsertSolution ? solutionValue : undefined}
				valueOperations={valueOperations}
				gradedValues={gradedValues}
				showIncorrect={correct === false && !state.done && Object.keys(feedback?.feedback ?? {}).length === 0}
			/>}
		</ExerciseForm>
		{state.solved && <p role="status">{messages.solved}</p>}
		{operationError && <p role="alert">{messages.operationError}</p>}
		{canInsertSolution && !showSolution && solution.status === 'error' && <p role="alert">{messages.solutionError}</p>}
		{canViewSolution && <>
			<Button type="button" aria-expanded={showSolution} onClick={() => setSolutionOpen(!showSolution)}>
				{showSolution ? messages.hideSolution : messages.showSolution}
			</Button>
			{showSolution && <div>
				{solution.status === 'loading' ? <p role="status">{messages.loadingSolution}</p> :
					solution.status === 'error' ? <p role="alert">{messages.solutionError}</p> :
						Solution && <Solution parameters={parameters} solution={solutionValue} />}
			</div>}
		</>}
		{!inspection && controls.startNewExercise && (state.done || mode === 'example') &&
			<Button type="button" variant="contained" disabled={pendingOperation !== undefined} onClick={() => void controls.startNewExercise?.()}>
				{pendingOperation === 'startNewExercise' ? messages.starting : messages.next}
			</Button>}
	</>
}

// Get the reported fields from the given report and input values, returning a mapping of field IDs to their grading feedback.
function getReportedFields(report: InputExerciseReport | undefined, inputValues: InputValueMap): Record<string, FieldGradingFeedback> {
	return Object.fromEntries(Object.keys(inputValues).flatMap(fieldId => {
		const field = report?.[fieldId]
		return field && typeof field === 'object' && 'correct' in field && typeof field.correct === 'boolean' ? [[fieldId, { correct: field.correct }]] : []
	}))
}
