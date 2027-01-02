import { type PropsWithChildren, type ReactNode, createContext, useContext } from 'react'

import { FormSection } from '@step-wise/form'
import { type GradingFeedbackSnapshot, FeedbackProvider } from '@step-wise/input-components'
import type { InputExerciseSolution, StepExerciseStepState } from '@step-wise/input-exercises'

export type StepScope = { step: number, active: boolean, showInput: boolean, state: StepExerciseStepState }
export const StepScopeContext = createContext<(StepScope & { feedback?: GradingFeedbackSnapshot, solution?: InputExerciseSolution }) | undefined>(undefined)

// Based on a step and a potential substep, set up a section ID for the Form.
export function stepSectionId(step: number, substep?: number): string {
	return substep === undefined ? `step-${step}` : `step-${step}-substep-${substep}`
}

// Access the StepScope context.
function useStepScope() {
	const scope = useContext(StepScopeContext)
	if (!scope) throw new Error('Step input areas must be rendered inside a StepExercise.')
	return scope
}

// Set up an input area for the given step. It determines whether it needs to be visible, depending on the exercise progress.
export function StepInputArea({ children, fallback = null }: PropsWithChildren<{ fallback?: ReactNode }>) {
	return useStepScope().showInput ? children : fallback
}

// Only show hints while the problem can still be answered.
export function StepHint({ children }: PropsWithChildren) {
	return useStepScope().active ? children : null
}

// Each substep has its own form section so solved substeps are excluded from subsequent submissions.
export function Substep({ substep, children }: PropsWithChildren<{ substep: number }>) {
	const { step, active, state, feedback, solution } = useStepScope()
	const solved = Boolean(state[`${substep}`])
	return <FormSection sectionId={stepSectionId(step, substep)} displayOnly={!active || solved}>
		<FeedbackProvider snapshot={feedback} revealedSolution={state.done || solved ? solution : undefined}>{children}</FeedbackProvider>
	</FormSection>
}
