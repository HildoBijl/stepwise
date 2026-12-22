import type { PropsWithChildren, ReactNode } from 'react'

import { FormSection } from '@step-wise/form'
import { TranslationGroup, useTranslationScope } from '@step-wise/i18n'
import { type GradingFeedbackSnapshot, FeedbackProvider } from '@step-wise/input-components'
import type { InputExerciseSolution } from '@step-wise/input-exercises'

import { ExerciseTranslationArea, useExerciseSolution } from '../inputExercise/index.ts'
import { ExercisePanel, messages } from '../presentation/index.ts'

import { type StepScope, StepScopeContext, stepSectionId } from './scope.tsx'

// A single Step in a StepExercise.
export function Step({ scope, title, animateOnMount = false, feedback, solutionValue, revealSolution, problem, solution, canViewSolution, solutionOpen, onSolutionToggle, actions, refresh, refreshing }: {
	scope: StepScope
	title: ReactNode
	animateOnMount?: boolean
	feedback?: GradingFeedbackSnapshot
	solutionValue?: InputExerciseSolution
	revealSolution?: boolean
	problem: ReactNode
	solution?: ReactNode
	canViewSolution: boolean
	solutionOpen: boolean
	onSolutionToggle?: () => void
	actions?: ReactNode
	refresh?: () => Promise<boolean>
	refreshing?: boolean
}) {
	const firstRevealedStep = animateOnMount && scope.step === 1
	return <StepTranslationGroup step={scope.step}>
		<ExercisePanel title={title} animateOnMount={animateOnMount} refresh={refresh} refreshing={refreshing} scrollIntoView={scope.step > 0 && (scope.active || firstRevealedStep)}>
			<FormSection sectionId={stepSectionId(scope.step)} displayOnly={!scope.active}>
				<StepScopeContext value={{ ...scope, feedback, solution: solutionValue }}>
					<FeedbackProvider snapshot={feedback} revealedSolution={revealSolution ? solutionValue : undefined}>
						<ExerciseTranslationArea name="problem">{problem}</ExerciseTranslationArea>
					</FeedbackProvider>
				</StepScopeContext>
			</FormSection>
			{actions}
		</ExercisePanel>
		{canViewSolution && <ExercisePanel title={messages.solution} animateOnMount={animateOnMount} expanded={solutionOpen} onToggle={onSolutionToggle} focusToggle={firstRevealedStep}>
			<ExerciseTranslationArea name="solution">
				<StepSolution>{solution}</StepSolution>
			</ExerciseTranslationArea>
		</ExercisePanel>}
	</StepTranslationGroup>
}

// Translation group wrapper for the exercise step.
function StepTranslationGroup({ step, children }: PropsWithChildren<{ step: number }>) {
	const { catalog } = useTranslationScope()
	return step === 0 || !catalog ? children : <TranslationGroup path={`step${step}`}>{children}</TranslationGroup>
}

// Loading/error boundary for the solution component.
function StepSolution({ children }: PropsWithChildren) {
	const solution = useExerciseSolution()
	if (solution.status === 'loading') return <p role="status">{messages.loadingSolution}</p>
	if (solution.status === 'error') return <p role="alert">{messages.solutionError}</p>
	return children
}
