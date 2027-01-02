import type { Awaitable } from '@step-wise/js-utils'
import type { ExerciseMetadata } from '@step-wise/exercise-definition'

import type { InputDependency, InputExerciseParameters, InputExerciseSolution, InputExerciseSpec, UpdateInputDependencyData } from './types.ts'

type SolutionCallbacks<
	TParameters extends InputExerciseParameters,
	TSolution extends InputExerciseSolution,
	TInputDependency,
	TContext,
> = Pick<InputExerciseSpec<ExerciseMetadata, TParameters, TSolution, TInputDependency, TContext>, 'getStaticSolution' | 'updateInputDependency' | 'getSolution'>

// Compute the reusable input-independent portion of a solution, preserving synchronous results.
export function computeStaticSolution<
	TParameters extends InputExerciseParameters = InputExerciseParameters,
	TSolution extends InputExerciseSolution = InputExerciseSolution,
	TInputDependency = InputDependency,
	TContext = undefined,
>(
	definition: SolutionCallbacks<TParameters, TSolution, TInputDependency, TContext>,
	parameters: TParameters,
	context: TContext,
): Awaitable<Partial<TSolution>> {
	const solution = definition.getStaticSolution === undefined ? {} : definition.getStaticSolution({ parameters, context })
	return isPromise(solution) ? Promise.resolve(solution) : solution
}

// Resolve the static solution through the asynchronous API.
export async function resolveStaticSolution<
	TParameters extends InputExerciseParameters = InputExerciseParameters,
	TSolution extends InputExerciseSolution = InputExerciseSolution,
	TInputDependency = InputDependency,
	TContext = undefined,
>(
	definition: SolutionCallbacks<TParameters, TSolution, TInputDependency, TContext>,
	parameters: TParameters,
	context: TContext,
): Promise<Partial<TSolution>> {
	return computeStaticSolution(definition, parameters, context)
}

// Update the dependency with the input submitted for the current exercise step.
export async function resolveUpdatedInputDependency<
	TParameters extends InputExerciseParameters = InputExerciseParameters,
	TSolution extends InputExerciseSolution = InputExerciseSolution,
	TInputDependency = InputDependency,
	TContext = undefined,
>(
	definition: SolutionCallbacks<TParameters, TSolution, TInputDependency, TContext>,
	data: UpdateInputDependencyData<TParameters, TSolution, TInputDependency, TContext>,
): Promise<TInputDependency | undefined> {
	return definition.updateInputDependency === undefined ? data.previousInputDependency : await definition.updateInputDependency(data)
}

// Compute the complete solution by combining its static and dynamic portions, preserving synchronous results.
export function computeSolution<
	TParameters extends InputExerciseParameters = InputExerciseParameters,
	TSolution extends InputExerciseSolution = InputExerciseSolution,
	TInputDependency = InputDependency,
	TContext = undefined,
>(
	definition: SolutionCallbacks<TParameters, TSolution, TInputDependency, TContext>,
	parameters: TParameters,
	inputDependency: TInputDependency | undefined,
	staticSolution: Partial<TSolution>,
	context: TContext,
): Awaitable<TSolution | undefined> {
	if (definition.getSolution === undefined) return undefined
	const dynamicSolution = definition.getSolution({ parameters, inputDependency, staticSolution, context })
	const merge = (dynamic: Partial<TSolution>): TSolution => ({ ...staticSolution, ...dynamic }) as TSolution
	return isPromise(dynamicSolution) ? Promise.resolve(dynamicSolution).then(merge) : merge(dynamicSolution)
}

// Resolve the complete solution through the asynchronous API.
export async function resolveSolution<
	TParameters extends InputExerciseParameters = InputExerciseParameters,
	TSolution extends InputExerciseSolution = InputExerciseSolution,
	TInputDependency = InputDependency,
	TContext = undefined,
>(
	definition: SolutionCallbacks<TParameters, TSolution, TInputDependency, TContext>,
	parameters: TParameters,
	inputDependency: TInputDependency | undefined,
	staticSolution: Partial<TSolution>,
	context: TContext,
): Promise<TSolution | undefined> {
	return computeSolution(definition, parameters, inputDependency, staticSolution, context)
}

function isPromise<T>(value: Awaitable<T>): value is Promise<T> {
	return typeof (value as Promise<T> | undefined)?.then === 'function'
}
