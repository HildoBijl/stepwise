import { useMemo } from 'react'

import { type InputExerciseMetadata, type InputExerciseParameters, type InputExerciseSolution, type InputExerciseSpec, resolveSolution, resolveStaticSolution } from '@step-wise/input-exercises'

// Input: data needed to set up the solution loader function.
export type SolutionLoaderOptions<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = {
	definition: SolutionDefinition<TParameters, TSolution, TDependency, TContext>
	parameters: TParameters
	inputDependency: TDependency | undefined
	context: TContext
}
type SolutionDefinition<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = Pick<InputExerciseSpec<InputExerciseMetadata, TParameters, TSolution, TDependency, TContext>, 'getStaticSolution' | 'getSolution' | 'updateInputDependency'>

// Output: the type of the solution loader function.
export type SolutionLoader<TSolution extends InputExerciseSolution = InputExerciseSolution> = () => Promise<TSolution | undefined>

// Hook that gives a loadSolution function that gives a promise returning the solution.
export function useSolutionLoader<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>({ definition, parameters, inputDependency, context }: SolutionLoaderOptions<TParameters, TSolution, TDependency, TContext>): SolutionLoader<TSolution> | undefined {
	// Reuse the static solution across changes to the input dependency.
	const loadStaticSolution = useMemo(() => {
		let request: Promise<Partial<TSolution>> | undefined
		return () => request ??= resolveStaticSolution(definition, parameters, context)
	}, [definition, parameters, context])

	// Cache the full solution for the current input dependency on first use.
	return useMemo(() => {
		if (!definition.getSolution) return undefined
		let request: Promise<TSolution | undefined> | undefined
		return () => request ??= loadStaticSolution().then(staticSolution => resolveSolution(definition, parameters, inputDependency, staticSolution, context))
	}, [definition, parameters, inputDependency, context, loadStaticSolution])
}
