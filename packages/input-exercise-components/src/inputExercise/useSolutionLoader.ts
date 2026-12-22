import { useMemo } from 'react'

import { type InputExerciseMetadata, type InputExerciseParameters, type InputExerciseSolution, type InputExerciseSpec, type InputExerciseValueOperations, resolveSolution, resolveStaticSolution } from '@step-wise/input-exercises'

// Input: data needed to set up the solution loader function.
export type SolutionLoaderOptions<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = {
	definition: SolutionDefinition<TParameters, TSolution, TDependency, TContext>
	storedDependency: unknown
	parameters: TParameters
	context: TContext
}
type SolutionDefinition<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext> = Pick<InputExerciseSpec<InputExerciseMetadata, TParameters, TSolution, TDependency, TContext>, 'getStaticSolution' | 'getSolution' | 'updateInputDependency'> & { valueOperations: InputExerciseValueOperations }

// Output: the types of the solution loader functions.
export type SolutionLoader<TSolution extends InputExerciseSolution = InputExerciseSolution> = () => Promise<TSolution | undefined>
export type DependencySolutionLoader<TSolution extends InputExerciseSolution = InputExerciseSolution> = (storedDependency: unknown) => Promise<TSolution | undefined>

// Cache solutions for the current exercise, including dependencies from earlier submissions.
export function useSolutionLoader<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>({ definition, parameters, storedDependency, context }: SolutionLoaderOptions<TParameters, TSolution, TDependency, TContext>) {
	// Set up a loader that loads the solution given an input dependency.
	const loadSolutionForDependency = useMemo((): DependencySolutionLoader<TSolution> | undefined => {
		if (!definition.getSolution) return undefined

		// Set up memory for the static solution and requests for the full solution.
		let staticRequest: Promise<Partial<TSolution>> | undefined
		const requests = new Map<string | undefined, Promise<TSolution | undefined>>()

		// Set up the function that returns the solution (in a promise) given a dependency.
		return dependency => {
			// If this has been requested before, return the promise.
			const key = JSON.stringify(dependency)
			const existing = requests.get(key)
			if (existing) return existing

			// Load the static solution, and then request the full solution.
			staticRequest ??= resolveStaticSolution(definition, parameters, context)
			const request = staticRequest.then(staticSolution => {
				const inputDependency = dependency === undefined ? undefined : definition.valueOperations.deserialize(dependency) as TDependency
				return resolveSolution(definition, parameters, inputDependency, staticSolution, context)
			})

			// Remember the request that was made.
			requests.set(key, request)
			return request
		}
	}, [definition, parameters, context])

	// Derive a loader for when no dependency is present.
	const loadSolution = useMemo((): SolutionLoader<TSolution> | undefined => loadSolutionForDependency && (() => loadSolutionForDependency(storedDependency)), [loadSolutionForDependency, storedDependency])

	// Return the respective loaders.
	return { loadSolution, loadSolutionForDependency }
}
