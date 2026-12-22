import { type PropsWithChildren, createContext, useContext, useMemo } from 'react'

import { useExercise, useExerciseOptions } from '@step-wise/exercise-manager'
import { type TranslationScope, TranslationArea, useTranslationScope } from '@step-wise/i18n'
import type { InputExerciseParameters, InputExerciseSolution } from '@step-wise/input-exercises'

import { type DependencySolutionLoader, type SolutionLoader, type SolutionLoaderOptions, useSolutionLoader } from './useSolutionLoader.ts'

// Input: The properties needed to be passed on to the InputExerciseProvider.
type InputExerciseProviderProps<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = PropsWithChildren<SolutionLoaderOptions<TParameters, TSolution, TDependency, TContext> & { allowCompletedSubmission?: boolean }>

// Output: The value that will be provided by the InputExerciseProvider.
type InputExerciseData = {
	canSubmit: boolean
	canInsertSolution: boolean
	strictFeedback: boolean
	solutionLoader: SolutionLoader | undefined
	loadSolutionForDependency: DependencySolutionLoader | undefined
	translationScope?: TranslationScope
}

// Set up the context and a hook that can access it.
const InputExerciseContext = createContext<InputExerciseData>({ canSubmit: false, canInsertSolution: false, strictFeedback: false, solutionLoader: undefined, loadSolutionForDependency: undefined })
export function useInputExerciseData(): InputExerciseData {
	return useContext(InputExerciseContext)
}

// The provider that determines and provides the respective data.
export function InputExerciseProvider<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>({ definition, parameters, storedDependency, context, children, allowCompletedSubmission = false }: InputExerciseProviderProps<TParameters, TSolution, TDependency, TContext>) {
	// Load in general exercise data.
	const { attempt, state, mode, participantId, controls } = useExercise()
	const { teacherMode, strictChecks } = useExerciseOptions()
	const translationScope = useTranslationScope()

	// Determine which buttons should be available.
	const canSubmit = Boolean(controls.submitAction && (attempt.mode === 'solo' || participantId !== undefined) && (!state.done || allowCompletedSubmission) && mode !== 'inspection')
	const canInsertSolution = teacherMode && canSubmit && attempt.mode === 'solo'

	// Set up a loader for the solution object.
	const { solutionLoader, loadSolutionForDependency } = useSolutionLoader({ definition, parameters, storedDependency, context })

	// Bundle it all in a context value.
	const value = useMemo(() => ({ canSubmit, canInsertSolution, strictFeedback: strictChecks, solutionLoader, loadSolutionForDependency, translationScope }), [canSubmit, canInsertSolution, strictChecks, solutionLoader, loadSolutionForDependency, translationScope])
	return <InputExerciseContext value={value}>{children}</InputExerciseContext>
}

// TranslationArea for this exercise: contents are wrapped in a TranslationArea if we're in a translation scope.
export function ExerciseTranslationArea({ name, children }: PropsWithChildren<{ name: string }>) {
	const { catalog } = useTranslationScope()
	return catalog ? <TranslationArea name={name}>{children}</TranslationArea> : children
}
