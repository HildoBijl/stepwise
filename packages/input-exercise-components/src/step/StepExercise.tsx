import { useMemo, useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'

import type { ExerciseParameters } from '@step-wise/exercise-definition'
import { useExercise } from '@step-wise/exercise-manager'
import { type InputExerciseAction, type InputExerciseHistoryData, type InputExerciseParameters, type InputExerciseReport, type InputExerciseSolution, type StepExercise as StepExerciseDefinition, type StepExerciseState, getCurrentStep } from '@step-wise/input-exercises'
import type { InputValueMap } from '@step-wise/input-interpretation'
import { useReferencePreservingValue } from '@step-wise/react-utils'

import { ExerciseForm, GroupExerciseActions, SoloExerciseActions, useNextExerciseFocus } from '../exerciseForm/index.ts'
import { type ExerciseFeedbackSolution, InputExerciseProvider, useExerciseSolution, useInputExerciseData } from '../inputExercise/index.ts'
import { ExercisePanel, NextExerciseButton, getStepTitle, messages } from '../presentation/index.ts'

import type { StepExerciseContent } from './types.ts'
import { stepSectionId } from './scope.tsx'
import { Step } from './Step.tsx'
import { ExampleStepSelect } from './example.tsx'
import { getStepHistory, getStepInputValues, getExampleStepOverride, reopenExampleStep } from './history.ts'
import { useStepFeedback } from './useStepFeedback.ts'

export type StepExerciseProps<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext, TDefinition = StepExerciseDefinition<TParameters, TSolution, TDependency, TContext>> = StepExerciseContent<TParameters, TSolution, ExerciseFeedbackSolution<TDefinition, TSolution>> & {
	definition: StepExerciseDefinition<TParameters, TSolution, TDependency, TContext> & TDefinition
}

// The component rendering a StepExercise.
export function StepExercise<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext, TDefinition>({ definition, ...content }: StepExerciseProps<TParameters, TSolution, TDependency, TContext, TDefinition>) {
	// Collect relevant data.
	const { attempt, state, context, participantId, mode, controls } = useExercise<InputExerciseAction, StepExerciseState, ExerciseParameters, InputExerciseReport, TContext>()
	const { valueOperations } = definition
	const rawParameters = useReferencePreservingValue(attempt.parameters)
	const parameters = useMemo(() => valueOperations.deserialize(rawParameters) as TParameters, [valueOperations, rawParameters])

	// Determine the exercise's event status with potential pending actions.
	const pendingEvent = attempt.mode === 'group' ? attempt.history.at(-1) : undefined
	const unresolvedEvent = pendingEvent && !('state' in pendingEvent) ? pendingEvent : undefined
	const resolvedCount = attempt.history.length - Number(Boolean(unresolvedEvent))
	const ownPendingAction = useReferencePreservingValue(unresolvedEvent?.actions.find(item => item.userId === participantId)?.action)

	// Check which user we are showing things for. Note: users may view another member's submission, which also applies their preceding history and input dependency.
	const [adoptedHistory, setAdoptedHistory] = useState<{ userId: string | undefined, sourceUserId: string | undefined, resolvedCount: number, ownPendingAction: InputExerciseAction | undefined }>()
	const selectedHistory = adoptedHistory?.resolvedCount === resolvedCount && adoptedHistory.ownPendingAction === ownPendingAction ? adoptedHistory : undefined
	const adoptedUserId = selectedHistory ? selectedHistory.userId : ownPendingAction?.type === 'input' ? ownPendingAction.adoptUserHistory : undefined
	const dependencyUserId = adoptedUserId ?? participantId
	const storedDependency = useReferencePreservingValue(attempt.mode === 'solo' ? state.inputDependency : dependencyUserId === undefined ? undefined : state.inputDependencies?.[dependencyUserId])

	// Set up a provider with the right parameters and input dependency. Wrap it around the contents.
	return <InputExerciseProvider definition={definition} parameters={parameters} storedDependency={storedDependency} context={context} allowCompletedSubmission={mode === 'example' && attempt.mode === 'solo' && Boolean(controls.overrideState)}>
		<StepExerciseBody {...content} definition={definition} parameters={parameters} adoptedUserId={adoptedUserId} historyUserId={selectedHistory?.sourceUserId ?? participantId} onAdopt={(userId, sourceUserId) => setAdoptedHistory({ userId, sourceUserId, resolvedCount, ownPendingAction })} />
	</InputExerciseProvider>
}

function StepExerciseBody<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext, TFeedbackSolution>({
	definition, Problem, steps, feedback: feedbackOptions, parameters, adoptedUserId, historyUserId, onAdopt,
}: StepExerciseContent<TParameters, TSolution, TFeedbackSolution> & {
	definition: StepExerciseDefinition<TParameters, TSolution, TDependency, TContext>
	parameters: TParameters
	adoptedUserId?: string
	historyUserId?: string
	onAdopt: (userId: string | undefined, sourceUserId?: string) => void
}) {
	// Gather data and determine some flags from them.
	const { attempt, state, mode, participantId, group, controls, pendingOperation, operationError } = useExercise<InputExerciseAction, StepExerciseState, ExerciseParameters, InputExerciseReport, TContext>()
	const { canSubmit, canInsertSolution, strictFeedback } = useInputExerciseData()
	const { submitAction, overrideState } = controls
	const inspection = mode === 'inspection'
	const example = mode === 'example'
	const pending = pendingOperation !== undefined
	const currentStep = getCurrentStep(state)
	const split = 'split' in state && state.split
	const done = Boolean(state.done)
	const retrying = example && done && canSubmit && Boolean(overrideState)
	const directlySolved = done && !split && !inspection && !example

	// Set up states needed for display purposes.
	const [workedStepsRevealed, setWorkedStepsRevealed] = useState(false)
	const [openedStepSolutions, setOpenedStepSolutions] = useState<Partial<Record<number, boolean>>>({})
	const [confirmSplit, setConfirmSplit] = useState(false)

	// Reconstruct the visible answers and their matching reports from partial submissions.
	const history = attempt as InputExerciseHistoryData<StepExerciseState>
	const events = useReferencePreservingValue(getStepHistory(history, historyUserId))
	const ownEvents = attempt.mode === 'solo' ? events : getStepHistory(history, participantId)
	const initialInputValues = useMemo((): InputValueMap => getStepInputValues(events, currentStep), [events, currentStep])

	// Set up the current solution and use it to determine the feedback.
	const solution = useExerciseSolution<TSolution>(canInsertSolution || done || example || inspection || currentStep > 1 || Boolean((split || feedbackOptions?.fields) && events.length))
	const solutionValue = solution.status === 'ready' ? solution.solution : undefined
	const showAllSteps = inspection || example || (directlySolved && workedStepsRevealed && solution.status !== 'loading')
	const feedback = useStepFeedback(definition, parameters, events, feedbackOptions, solutionValue, strictFeedback)

	// Determine the current substeps that are active (not solved yet), and which section IDs correspond to it. It's what can be submitted.
	const substeps = definition.metadata.steps[currentStep - 1]
	const sectionIds = canSubmit ? [stepSectionId(currentStep), ...(Array.isArray(substeps) && split ? substeps.flatMap((_, index) => !retrying && state[`${currentStep}`]?.[`${index + 1}`] ? [] : [stepSectionId(currentStep, index + 1)]) : [])] : []

	// Determine the most recent action taken.
	const lastOwnInput = ownEvents.findLast(event => event.step === currentStep)
	const groupEvent = history.mode === 'group' ? history.history.at(-1) : undefined
	const pendingGroupEvent = groupEvent && !('state' in groupEvent) ? groupEvent : undefined
	const lastAction = pendingGroupEvent?.actions.find(item => item.userId === participantId)?.action ?? lastOwnInput?.action

	// Set up labels and handlers for the give-up and example-select dropdown buttons.
	const giveUpLabel = currentStep === 0 ? messages.solveStepWise : messages.giveUpStep
	const giveUp = () => {
		if (mode === 'practice' && currentStep === 0 && attempt.history.length === 0 && !canInsertSolution) setConfirmSplit(true)
		else void controls.submitAction?.({ type: 'giveUp' })
	}
	const exampleSelect = example && overrideState && history.mode === 'solo' && <ExampleStepSelect step={currentStep} count={steps.length} pending={pending} select={step => {
		const { state, retainHistory } = getExampleStepOverride(history, step)
		void overrideState(state, { retainHistory })
	}} />

	// Move keyboard focus to the next-exercise button when the final answer is accepted.
	const { nextButton, markSubmitted, onFocusCapture, onBlurCapture } = useNextExerciseFocus(done && !example, pending)

	// Set up the exercise action buttons.
	const actions = canSubmit && (attempt.mode === 'solo' ? <SoloExerciseActions
		key={currentStep} sectionIds={sectionIds} pending={pending} submitting={pendingOperation === 'submitAction'} example={example}
		giveUp={giveUp} giveUpLabel={example ? undefined : giveUpLabel} additionalActions={exampleSelect}
		solution={canInsertSolution ? solutionValue : undefined} valueOperations={definition.valueOperations}
		gradedValues={example && lastOwnInput ? getStepInputValues(ownEvents.filter(event => event.step === currentStep), currentStep) : lastOwnInput?.action.input}
	/> : participantId && <GroupExerciseActions
		sectionIds={sectionIds} giveUpLabel={giveUpLabel} solvingStepWise={currentStep === 0}
		getPriorInput={userId => currentStep === 0 ? {} : getStepInputValues(getStepHistory(history, userId, { resolvedOnly: true }), currentStep)}
		participantId={participantId} group={group}
		actions={pendingGroupEvent?.actions ?? []} lastAction={lastAction} adoptedUserId={adoptedUserId}
		onAdopt={onAdopt} controls={controls} pending={pending} submitting={pendingOperation === 'submitAction'}
	/>)

	// Set up the respective Steps within the StepExercise.
	const renderedSteps = steps.map(({ Problem: StepProblem, Solution }, index) => {
		const step = index + 1
		if (step > currentStep && !showAllSteps) return null
		const stateAtStep = split ? state[`${step}`] ?? {} : {}
		const active = canSubmit && split && step === currentStep
		const showInput = active || events.some(event => event.step === step)
		const canViewSolution = showAllSteps || Boolean(stateAtStep.done)
		const stepSolutionOpen = openedStepSolutions[step] ?? (!example && (inspection || (done && !split) || Boolean(stateAtStep.givenUp)))
		return <Step
			key={step}
			scope={{ step, active, showInput, state: active && retrying ? {} : stateAtStep }}
			title={getStepTitle(step)}
			animateOnMount={directlySolved}
			problem={<StepProblem parameters={parameters} />}
			solution={<Solution parameters={parameters} solution={solutionValue} />}
			feedback={feedback.get(step)}
			solutionValue={solutionValue}
			revealSolution={Boolean(stateAtStep.done) && !(active && retrying)}
			canViewSolution={canViewSolution}
			solutionOpen={stepSolutionOpen}
			onSolutionToggle={() => setOpenedStepSolutions(previous => ({ ...previous, [step]: !stepSolutionOpen }))}
			actions={active && actions} />
	})

	// Render the StepExercise.
	return <>
		<ExerciseForm key={split ? 'steps' : 'main'} valueOperations={definition.valueOperations} initialInputValues={initialInputValues} submissionSections={sectionIds} readOnly={!canSubmit || pending} displayOnly={inspection || (done && !retrying)} restoreInput={!example} onFocusCapture={onFocusCapture} onBlurCapture={onBlurCapture} onSubmit={submitAction && (input => {
			if (!canSubmit || pending) return Promise.resolve(false)
			markSubmitted()
			const action: InputExerciseAction = { type: 'input', input, ...(adoptedUserId !== undefined && { adoptUserHistory: adoptedUserId }) }
			if (retrying && overrideState) return overrideState(reopenExampleStep(state, currentStep), { retainHistory: attempt.history.length, action })
			return submitAction(action)
		})}>
			<Step scope={{ step: 0, active: canSubmit && !split, showInput: !split && (canSubmit || events.some(event => event.step === 0)), state: {} }} title={example ? messages.example : messages.practice} refresh={example ? controls.startNewExercise : undefined} refreshing={pending} problem={<Problem parameters={parameters} />} feedback={feedback.get(0)} solutionValue={solutionValue} revealSolution={done && !split && !retrying} canViewSolution={false} solutionOpen={false} actions={!split && actions} />
			{directlySolved && !showAllSteps ? <ExercisePanel title={messages.solution} expanded={false} onToggle={() => setWorkedStepsRevealed(true)} /> : renderedSteps}
		</ExerciseForm>
		<Dialog open={confirmSplit} onClose={() => setConfirmSplit(false)}>
			<DialogTitle sx={{ color: 'warning.main' }}>{messages.confirmSplitTitle}</DialogTitle>
			<DialogContent>{messages.confirmSplitMessage}</DialogContent>
			<DialogActions>
				<Button onClick={() => setConfirmSplit(false)}>{messages.confirmSplitCancel}</Button>
				<Button color="warning" onClick={() => { setConfirmSplit(false); void controls.submitAction?.({ type: 'giveUp' }) }}>{messages.showSteps}</Button>
			</DialogActions>
		</Dialog>
		{operationError && <p role="alert">{messages.operationError}</p>}
		{canInsertSolution && solution.status === 'error' && <p role="alert">{messages.solutionError}</p>}
		{!inspection && !example && controls.startNewExercise && done && <NextExerciseButton buttonRef={nextButton} start={controls.startNewExercise} pending={pending} starting={pendingOperation === 'startNewExercise'} />}
	</>
}
