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

// Output: the cached result of loading a solution.
type SolutionLoadResult<TSolution> = { status: 'unavailable' } | { status: 'ready', solution: TSolution } | { status: 'error', error: unknown }
export type SolutionLoader<TSolution extends InputExerciseSolution = InputExerciseSolution> = {
	load: () => Promise<TSolution | undefined>
	loadResult: () => Promise<SolutionLoadResult<TSolution>>
}
export type DependencySolutionLoader<TSolution extends InputExerciseSolution = InputExerciseSolution> = (storedDependency: unknown) => Promise<TSolution | undefined>

// Create a loader for the solution. Share the same promise across all consumers.
function createSolutionLoader<TSolution extends InputExerciseSolution>(load: () => Promise<TSolution | undefined>): SolutionLoader<TSolution> {
	let request: Promise<SolutionLoadResult<TSolution>> | undefined
	const loadResult = () => request ??= load().then<SolutionLoadResult<TSolution>, SolutionLoadResult<TSolution>>(
		solution => solution === undefined ? { status: 'unavailable' } : { status: 'ready', solution },
		error => ({ status: 'error', error }),
	)
	return {
		load: async () => {
			const result = await loadResult()
			if (result.status === 'error') throw result.error
			return result.status === 'ready' ? result.solution : undefined
		},
		loadResult,
	}
}

// Cache solutions for the current exercise, including dependencies from earlier submissions.
export function useSolutionLoader<TParameters extends InputExerciseParameters, TSolution extends InputExerciseSolution, TDependency, TContext>({ definition, parameters, storedDependency, context }: SolutionLoaderOptions<TParameters, TSolution, TDependency, TContext>) {
	// Set up a loader that loads the solution given an input dependency.
	const getLoaderForDependency = useMemo(() => {
		if (!definition.getSolution) return undefined

		// Set up memory for the static solution and requests for the full solution.
		let staticRequest: Promise<Partial<TSolution>> | undefined
		const requests = new Map<string | undefined, SolutionLoader<TSolution>>()

		// Retrieve the shared solution loader for a given dependency.
		return (dependency: unknown): SolutionLoader<TSolution> => {
			// If this has been requested before, return the promise.
			const key = JSON.stringify(dependency)
			const existing = requests.get(key)
			if (existing) return existing

			// Load the static solution, and then request the full solution when needed.
			const request = createSolutionLoader(() => {
				staticRequest ??= resolveStaticSolution(definition, parameters, context)
				return staticRequest.then(staticSolution => {
					const inputDependency = dependency === undefined ? undefined : definition.valueOperations.deserialize(dependency) as TDependency
					return resolveSolution(definition, parameters, inputDependency, staticSolution, context)
				})
			})

			// Remember the request that was made.
			requests.set(key, request)
			return request
		}
	}, [definition, parameters, context])

	// Expose the current solution loader and a function for requesting historical solutions.
	const solutionLoader = useMemo(() => getLoaderForDependency?.(storedDependency), [getLoaderForDependency, storedDependency])
	const loadSolutionForDependency = useMemo((): DependencySolutionLoader<TSolution> | undefined => getLoaderForDependency && (dependency => getLoaderForDependency(dependency).load()), [getLoaderForDependency])

	// Return the respective loaders.
	return { solutionLoader, loadSolutionForDependency }
}
