import type { ComponentType } from 'react'

import type { MonoExercise as MonoExerciseDefinition } from '@step-wise/input-exercises'

import type { FeedbackCheckData, FeedbackOptions, SubfieldFeedbackData } from '../feedback/types.ts'
import type { ExerciseContentProps, ExerciseFeedbackData as MonoFeedbackData, ExerciseSolutionValue } from '../inputExercise/index.ts'

// Keep the mono exercise's public argument types available to existing exercise authors.
export type { ExerciseContentProps as MonoProblemProps, ExerciseContentProps as MonoSolutionProps, ExerciseFeedbackData as MonoFeedbackData, ExerciseSolutionValue as MonoFeedbackSolution } from '../inputExercise/index.ts'

// Derive types of front-end components and functions based on the exercise's definition.
export type MonoExerciseComponentData<TDefinition> = TDefinition extends MonoExerciseDefinition<infer TParameters, infer TSolution, infer _TDependency, infer _TContext> ? {
	Problem: ExerciseContentProps<TParameters, ExerciseSolutionValue<TDefinition, TSolution>>
	Solution: ExerciseContentProps<TParameters, ExerciseSolutionValue<TDefinition, TSolution>>
	feedbackCheck: FeedbackCheckData<MonoFeedbackData<TParameters, ExerciseSolutionValue<TDefinition, TSolution>>>
	subfieldFeedback: SubfieldFeedbackData<MonoFeedbackData<TParameters, ExerciseSolutionValue<TDefinition, TSolution>>>
} : never

// Define the parameters that are needed to render a Mono exercise.
export type MonoExerciseContent<TParameters, TSolution, TContentSolution = TSolution | undefined> = {
	Problem: ComponentType<ExerciseContentProps<TParameters, TContentSolution>>
	Solution: ComponentType<ExerciseContentProps<TParameters, TContentSolution>>
	feedback?: FeedbackOptions<MonoFeedbackData<TParameters, TContentSolution>>
}
