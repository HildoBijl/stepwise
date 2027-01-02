import type { ComponentType } from 'react'

import type { InputExerciseParameters, InputExerciseSolution, StepExercise as StepExerciseDefinition } from '@step-wise/input-exercises'

import type { FeedbackCheckData, FeedbackOptions, SubfieldFeedbackData } from '../feedback/types.ts'
import type { ExerciseContentProps, ExerciseFeedbackData, ExerciseSolutionValue } from '../inputExercise/index.ts'

export type StepFeedbackData<TParameters, TSolution> = ExerciseFeedbackData<TParameters, TSolution> & { step: number }

// Derive types of front-end components and functions based on the exercise's definition.
export type StepExerciseComponentData<TDefinition> = TDefinition extends StepExerciseDefinition<infer TParameters, infer TSolution, infer _TDependency, infer _TContext> ? {
	Problem: ExerciseContentProps<TParameters, ExerciseSolutionValue<TDefinition, TSolution>>
	Solution: ExerciseContentProps<TParameters, ExerciseSolutionValue<TDefinition, TSolution>>
	feedbackCheck: FeedbackCheckData<StepFeedbackData<TParameters, ExerciseSolutionValue<TDefinition, TSolution>>>
	subfieldFeedback: SubfieldFeedbackData<StepFeedbackData<TParameters, ExerciseSolutionValue<TDefinition, TSolution>>>
} : never

// Define the parameters that are needed to render a step exercise.
export type StepExerciseContent<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TContentSolution = TSolution | undefined> = {
	Problem: ComponentType<ExerciseContentProps<TParameters, TContentSolution>>
	steps: readonly {
		Problem: ComponentType<ExerciseContentProps<TParameters, TContentSolution>>
		Solution: ComponentType<ExerciseContentProps<TParameters, TContentSolution>>
		carryForward?: Readonly<Record<string, string>>
	}[]
	feedback?: FeedbackOptions<StepFeedbackData<TParameters, TContentSolution>>
}
