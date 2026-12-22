import type { ComponentType } from 'react'

import type { MonoExercise as MonoExerciseDefinition } from '@step-wise/input-exercises'

import type { FeedbackCheckData, FeedbackOptions, SubfieldFeedbackData } from '../feedback/types.ts'
import type { ExerciseProblemProps as MonoProblemProps, ExerciseSolutionProps as MonoSolutionProps, ExerciseFeedbackData as MonoFeedbackData, ExerciseFeedbackSolution as MonoFeedbackSolution } from '../inputExercise/index.ts'

// Keep the mono exercise's public argument types available to existing exercise authors.
export type { ExerciseProblemProps as MonoProblemProps, ExerciseSolutionProps as MonoSolutionProps, ExerciseFeedbackData as MonoFeedbackData, ExerciseFeedbackSolution as MonoFeedbackSolution } from '../inputExercise/index.ts'

// Derive types of front-end components and functions based on the exercise's definition.
export type MonoExerciseComponentData<TDefinition> = TDefinition extends MonoExerciseDefinition<infer TParameters, infer TSolution, infer _TDependency, infer _TContext> ? {
	Problem: MonoProblemProps<TParameters>
	Solution: MonoSolutionProps<TParameters, TSolution>
	feedbackCheck: FeedbackCheckData<MonoFeedbackData<TParameters, MonoFeedbackSolution<TDefinition, TSolution>>>
	subfieldFeedback: SubfieldFeedbackData<MonoFeedbackData<TParameters, MonoFeedbackSolution<TDefinition, TSolution>>>
} : never

// Define the parameters that are needed to render a Mono exercise.
export type MonoExerciseContent<TParameters, TSolution, TFeedbackSolution = TSolution | undefined> = {
	Problem: ComponentType<MonoProblemProps<TParameters>>
	Solution: ComponentType<MonoSolutionProps<TParameters, TSolution>>
	feedback?: FeedbackOptions<MonoFeedbackData<TParameters, TFeedbackSolution>>
}
