import { type OneToOneMatching, getMaximumOneToOneMatching, getOneToOneMatching, invertOneToOneMatching } from '@step-wise/js-utils'

import type { Load } from './types.ts'
import type { LoadComparisonOptionsInput } from './comparisonOptions.ts'
import { loadsEqual } from './comparison.ts'

export type LoadListComparisonReport = {
	equal: boolean
	inputMatching: OneToOneMatching
	solutionMatching: OneToOneMatching
}

export type LoadListComparisonOptions = LoadComparisonOptionsInput | ((load: Load, index: number) => LoadComparisonOptionsInput)

// Compare two lists containing loads. Try to match them up to see if they can be seen as equal.
export function compareLoadLists(input: readonly Load[], solution: readonly Load[], options: LoadListComparisonOptions = {}): LoadListComparisonReport {
	// Determine the matching.
	let inputMatching: OneToOneMatching
	if (typeof options === 'function') {
		const comparisons = solution.map(options)
		inputMatching = getMaximumOneToOneMatching(input.map(inputLoad => solution.map((load, index) => loadsEqual(inputLoad, load, comparisons[index]))))
	} else {
		inputMatching = getOneToOneMatching(input, solution, (inputLoad, solutionLoad) => loadsEqual(inputLoad, solutionLoad, options))
	}

	// Return the result.
	return {
		equal: input.length === solution.length && inputMatching.every(index => index !== undefined),
		inputMatching,
		solutionMatching: invertOneToOneMatching(inputMatching, solution.length),
	}
}

// Check if two lists of loads are equal.
export function loadListsEqual(input: readonly Load[], solution: readonly Load[], options: LoadListComparisonOptions = {}): boolean {
	return compareLoadLists(input, solution, options).equal
}
