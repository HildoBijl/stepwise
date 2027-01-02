import type { Quantity } from '@step-wise/physics-core'
import { type Load, reverseLoad } from '@step-wise/engineering-mechanics'
import { gradeQuantity } from '@step-wise/physics-grading'
import { gradeFreeBodyDiagram } from '@step-wise/mechanics-grading'

import { getLoadDirectionIndices } from './support.ts'

export function getLoadDirectionDependency(input: { loads?: unknown }, solution: { loads?: Load[] }): boolean[] {
	return getLoadDirectionIndices(input.loads, solution.loads ?? [])
}

export function getLoadAdjustedSolution(inputDependency: boolean[] | undefined, solution: { loads: Load[], loadValues: Quantity[] }) {
	const directionIndices = inputDependency ?? solution.loads.map(() => true)
	const hasAdjustedSolution = directionIndices.includes(false)
	const loads = solution.loads.map((load, index) => directionIndices[index] ? load : reverseLoad(load))
	const loadValues = solution.loadValues.map((value, index) => directionIndices[index] ? value : value.negate())
	return { directionIndices, hasAdjustedSolution, loads, loadValues }
}

// These exercises calculate separate horizontal and vertical reaction components. Their directions must remain parallel to the expected axes.
export function gradeReactionDiagram(answer: readonly Load[], expected: readonly Load[]) {
	return gradeFreeBodyDiagram(answer, expected, {
		reactionLoads: expected.slice(1).map((_, index) => index + 1),
		force: { direction: 'parallel' },
		comparisonForLoad: (_, index) => index === 0 ? { force: { direction: 'equal' }, moment: { direction: 'equal' } } : {},
	})
}

export function gradeReactionQuantity(answer: Quantity, expected: Quantity) {
	return gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } })
}
