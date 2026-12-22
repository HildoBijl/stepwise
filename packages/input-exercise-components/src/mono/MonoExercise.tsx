import { type ComponentType, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { type ExerciseParameters, getLastAction } from '@step-wise/exercise-definition'
import { useExercise } from '@step-wise/exercise-manager'
import type { GradingFeedbackSnapshot } from '@step-wise/input-components'
import { type InputExerciseAction, type InputExerciseHistoryData, type InputExerciseInput, type InputExerciseParameters, type InputExerciseReport, type InputExerciseSolution, type InputExerciseValueOperations, type MonoExercise as MonoExerciseDefinition, type MonoExerciseState, getLastInputEvent } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'
import { useReferencePreservingValue } from '@step-wise/react-utils'

import { ExerciseForm, GroupExerciseActions, SoloExerciseActions } from '../exerciseForm/index.ts'
import type { FeedbackCheckData, FeedbackOptions, SubfieldFeedbackData } from '../feedback/types.ts'
import { resolveGradingFeedback } from '../feedback/resolveGradingFeedback.ts'
import { ExerciseTranslationArea, InputExerciseProvider, useExerciseSolution, useInputExerciseData } from '../inputExercise/index.ts'
import { ExercisePanel, NextExerciseButton, messages } from '../presentation/index.ts'

// The props given to the various parts of the Mono exercise.
export type MonoProblemProps<TParameters> = { parameters: TParameters }
export type MonoSolutionProps<TParameters, TSolution> = { parameters: TParameters, solution: TSolution | undefined }

// The type of the feedback data that is passed to exercise-specific feedback checks.
export type MonoFeedbackData<TParameters, TSolution> = {
	parameters: TParameters
	inputValues: InputValueMap
	input: InputExerciseInput
	solution: TSolution
	report: InputExerciseReport | undefined
	correct: boolean | undefined
}

// The solution for a MonoExercise feedback is either a Solution object if getSolution is defined, or possibly undefined if it's not.
export type MonoFeedbackSolution<TDefinition, TSolution> =
	TDefinition extends { getSolution: (...args: never[]) => unknown } ? TSolution :
	TDefinition extends { getSolution?: undefined } ? undefined :
	TSolution | undefined

// Argument types for frontend functions declared separately from the factory call.
export type MonoExerciseComponentData<TDefinition> = TDefinition extends MonoExerciseDefinition<infer TParameters, infer TSolution, infer _TDependency, infer _TContext> ? {
	Problem: MonoProblemProps<TParameters>
	Solution: MonoSolutionProps<TParameters, TSolution>
	feedbackCheck: FeedbackCheckData<MonoFeedbackData<TParameters, MonoFeedbackSolution<TDefinition, TSolution>>>
	subfieldFeedback: SubfieldFeedbackData<MonoFeedbackData<TParameters, MonoFeedbackSolution<TDefinition, TSolution>>>
} : never

// The parameters that are needed to render a Mono exercise.
export type MonoExerciseContent<TParameters, TSolution, TFeedbackSolution = TSolution | undefined> = {
	Problem: ComponentType<MonoProblemProps<TParameters>>
	Solution?: ComponentType<MonoSolutionProps<TParameters, TSolution>>
	feedback?: FeedbackOptions<MonoFeedbackData<TParameters, TFeedbackSolution>>
}

// The props passed to the MonoExercise component.
export type MonoExerciseProps<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext, TDefinition = MonoExerciseDefinition<TParameters, TSolution, TDependency, TContext>> = MonoExerciseContent<TParameters, TSolution, MonoFeedbackSolution<TDefinition, TSolution>> & {
	definition: MonoExerciseDefinition<TParameters, TSolution, TDependency, TContext> & TDefinition
}

// The MonoExercise component renders an exercise with a single step.
export function MonoExercise<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext, TDefinition = MonoExerciseDefinition<TParameters, TSolution, TDependency, TContext>>({ definition, ...content }: MonoExerciseProps<TParameters, TSolution, TDependency, TContext, TDefinition>) {
	// Retrieve the raw exercise data.
	const { attempt, state, context, participantId } = useExercise<InputExerciseAction, MonoExerciseState, ExerciseParameters, InputExerciseReport, TContext>()

	// Determine the exercise parameters in domain value.
	const rawParameters = useReferencePreservingValue(attempt.parameters)
	const { valueOperations } = definition
	const parameters = useMemo(() => valueOperations.deserialize(rawParameters) as TParameters, [valueOperations, rawParameters])

	// Check if the user adopted the history from someone else in the group.
	const [adoptedHistory, setAdoptedHistory] = useState<{ userId: string, eventCount: number }>()
	const adoptedUserId = adoptedHistory?.eventCount === attempt.history.length ? adoptedHistory.userId : undefined

	// Determine the current user's input dependency in domain value.
	const dependencyUserId = adoptedUserId ?? participantId
	const storedDependency = useReferencePreservingValue(attempt.mode === 'solo' ? state.inputDependency : dependencyUserId === undefined ? undefined : state.inputDependencies?.[dependencyUserId])
	const inputDependency = useMemo(() => storedDependency === undefined ? undefined : valueOperations.deserialize(storedDependency) as TDependency, [valueOperations, storedDependency])

	// Wrap the MonoExercise contents in the InputExerciseProvider to give it its proper info.
	return <InputExerciseProvider
		definition={definition}
		parameters={parameters}
		inputDependency={inputDependency}
		context={context}>
		<MonoExerciseBody<TParameters, TSolution, MonoFeedbackSolution<TDefinition, TSolution>>
			{...content}
			hasSolution={definition.getSolution !== undefined}
			parameters={parameters}
			valueOperations={valueOperations}
			adoptedUserId={adoptedUserId}
			onAdopt={userId => setAdoptedHistory(userId === undefined ? undefined : { userId, eventCount: attempt.history.length })} />
	</InputExerciseProvider>
}

// The props given to the MonoExercise body.
type MonoBodyProps<TParameters, TSolution, TFeedbackSolution> = MonoExerciseContent<TParameters, TSolution, TFeedbackSolution> & {
	hasSolution: boolean
	parameters: TParameters
	valueOperations: InputExerciseValueOperations
	adoptedUserId?: string
	onAdopt: (userId: string | undefined) => void
}

// The inner part of the MonoExercise, where the actual components are rendered.
function MonoExerciseBody<TParameters, TSolution extends InputExerciseSolution, TFeedbackSolution>({ Problem, Solution, feedback: feedbackOptions, hasSolution, parameters, valueOperations, adoptedUserId, onAdopt }: MonoBodyProps<TParameters, TSolution, TFeedbackSolution>) {
	// Load in the exercise data.
	const { attempt, state, mode, participantId, group, controls, pendingOperation, operationError } = useExercise<InputExerciseAction, MonoExerciseState>()
	const { submitAction } = controls
	const { canSubmit, canInsertSolution, strictFeedback } = useInputExerciseData()

	// Determine various status properties about how to show the solution.
	const inspection = mode === 'inspection'
	const example = mode === 'example'
	const pending = pendingOperation !== undefined
	const readOnly = !canSubmit || pending
	const displayOnly = inspection || !!state.done
	const focusedEditor = useRef<HTMLElement | null>(null)
	const focusAfterSubmit = useRef(false)
	const nextButton = useRef<HTMLButtonElement>(null)

	useLayoutEffect(() => {
		if (pending) return
		const button = nextButton.current
		const editor = focusedEditor.current
		const shouldFocus = focusAfterSubmit.current || editor !== null
		focusAfterSubmit.current = false
		if (!button || button.disabled || !shouldFocus) return
		const { activeElement, body } = button.ownerDocument
		if (activeElement === editor || activeElement === body) button.focus()
		focusedEditor.current = null
	}, [displayOnly, pending])

	// Determine whether or not to show the solution.
	const canViewSolution = Boolean(Solution && (inspection || example || state.done))
	const [solutionOpen, setSolutionOpen] = useState<boolean>()
	const showSolution = canViewSolution && (solutionOpen ?? (inspection || (!example && !state.solved)))

	// Load in the most recent graded input, and determine the corresponding report and whether or not the submission was correct.
	const canReadHistory = attempt.mode === 'solo' || participantId !== undefined
	const inputExerciseAttempt = attempt as InputExerciseHistoryData<MonoExerciseState>
	const lastInput = canReadHistory ? getLastInputEvent(inputExerciseAttempt, participantId) : undefined
	const gradedInput = canReadHistory ? getLastInputEvent(inputExerciseAttempt, adoptedUserId ?? participantId, { resolvedOnly: true }) : undefined
	const report = gradedInput?.mode === 'solo' ? gradedInput.event.report : gradedInput && 'state' in gradedInput.event ? gradedInput.event.report?.[gradedInput.userId] : undefined
	const correct = gradedInput?.mode === 'solo' ? Boolean(gradedInput.event.state.solved) : undefined

	// Extract the solution object when it's needed.
	const solutionRequested = Boolean(state.done) || showSolution || solutionOpen !== undefined
	const hasFeedbackChecks = Boolean(feedbackOptions?.fields)
	const solution = useExerciseSolution<TSolution>(solutionRequested || canInsertSolution || (hasFeedbackChecks && Boolean(gradedInput)))
	const solutionValue = solution.status === 'ready' ? solution.solution : undefined

	// Determine the most recent group event if we're in group mode.
	const groupEvent = attempt.mode === 'group' ? attempt.history.at(-1) : undefined
	const pendingGroupEvent = groupEvent && !('state' in groupEvent) ? groupEvent : undefined
	const lastAction = canReadHistory ? getLastAction(attempt, participantId) : undefined

	// Determine the feedback based on the last graded input.
	const gradedValues = gradedInput?.action.input
	const feedback = useMemo((): GradingFeedbackSnapshot | undefined => {
		if (!gradedValues) return undefined
		const checkData = hasFeedbackChecks && (!hasSolution || solutionValue !== undefined) ? { parameters, inputValues: gradedValues, input: valueOperations.interpretInput(gradedValues), solution: solutionValue as TFeedbackSolution, report, correct } : undefined
		return resolveGradingFeedback(gradedValues, report, feedbackOptions, checkData, strictFeedback)
	}, [gradedValues, feedbackOptions, hasFeedbackChecks, hasSolution, parameters, valueOperations, solutionValue, report, correct, strictFeedback])

	// Render the MonoExercise.
	return <>
		<ExercisePanel title={example ? messages.example : messages.practice} refresh={example ? controls.startNewExercise : undefined} refreshing={pending}>
			<ExerciseForm valueOperations={valueOperations} initialInputValues={lastInput?.action.input} feedback={feedback} revealedSolution={state.done ? solutionValue : undefined}
				readOnly={readOnly} displayOnly={displayOnly} restoreInput={inspection}
				onFocusCapture={event => {
					focusedEditor.current = event.target.matches('input, textarea, select, [role="textbox"], [role="group"][tabindex]') ? event.target : null
				}}
				onBlurCapture={() => { focusedEditor.current = null }}
				onSubmit={submitAction && (input => {
					focusAfterSubmit.current = true
					return submitAction({ type: 'input', input, ...(adoptedUserId !== undefined && { adoptUserHistory: adoptedUserId }) })
				})}>
				<ExerciseTranslationArea name="problem">
					<Problem parameters={parameters} />
				</ExerciseTranslationArea>
				{canSubmit && (attempt.mode === 'solo' ? <SoloExerciseActions
					pending={pending} submitting={pendingOperation === 'submitAction'} example={example}
					giveUp={() => void submitAction?.({ type: 'giveUp' })} solution={canInsertSolution ? solutionValue : undefined}
					valueOperations={valueOperations} gradedValues={lastAction?.type === 'input' ? lastAction.input : undefined}
				/> : participantId && <GroupExerciseActions
					participantId={participantId} group={group} actions={pendingGroupEvent?.actions ?? []} lastAction={lastAction}
					adoptedUserId={adoptedUserId} onAdopt={onAdopt} controls={controls} pending={pending} submitting={pendingOperation === 'submitAction'}
				/>)}
			</ExerciseForm>
			{operationError && <p role="alert">{messages.operationError}</p>}
			{canInsertSolution && !showSolution && solution.status === 'error' && <p role="alert">{messages.solutionError}</p>}
		</ExercisePanel>
		{canViewSolution && <ExercisePanel title={messages.solution} expanded={showSolution} onToggle={() => setSolutionOpen(!showSolution)}>
			{solution.status === 'loading'
				? <p role="status">{messages.loadingSolution}</p>
				: solution.status === 'error'
					? <p role="alert">{messages.solutionError}</p>
					: Solution && <ExerciseTranslationArea name="solution">
						<Solution parameters={parameters} solution={solutionValue} />
					</ExerciseTranslationArea>}
		</ExercisePanel>}
		{!inspection && controls.startNewExercise && state.done &&
			<NextExerciseButton buttonRef={nextButton} start={controls.startNewExercise} pending={pending} starting={pendingOperation === 'startNewExercise'} />}
	</>
}
