import { type OneToOneMatching, anglesEqual } from '@step-wise/js-utils'
import { type Load, type LoadComparisonOptions, type LoadComparisonOptionsInput, type NamedPointInput, compareLoadLists, compareLoads, freeBodyDiagramComparisonOptions, isForce, isLoadAtPoint, resolveLoadComparisonOptions } from '@step-wise/engineering-mechanics'
import type { FieldGradeReport, GradingNote } from '@step-wise/input-exercises'

// Input types: what we can enter into the grading function.
export type FreeBodyDiagramGradingOptions = LoadComparisonOptionsInput & {
	reactionLoads?: 'all' | readonly number[]
	comparisonForLoad?: (load: Load, index: number) => LoadComparisonOptionsInput
	namedPoints?: readonly NamedPointInput[]
}

// Output types: the type of report we get from the grading function.
export type FreeBodyDiagramIssueCode = 'missingLoads' | 'unexpectedLoads' | 'incorrectLoads' | 'incorrectLoadType' | 'incorrectLoadPosition' | 'incorrectForceLine' | 'incorrectForceDirection' | 'incorrectMomentDirection' | 'incorrectApplicationPoint' | 'incorrectOpeningDirection' | 'parallelForces'
export type FreeBodyDiagramGradeReport = FieldGradeReport<GradingNote<FreeBodyDiagramIssueCode>>

// Grade a FreeBodyDiagram by matching loads one-to-one, preserving the submitted indices for the feedback on each arrow.
export function gradeFreeBodyDiagram(answer: readonly Load[], expected: readonly Load[], options: FreeBodyDiagramGradingOptions = {}): FreeBodyDiagramGradeReport {
	// Process the given comparison options.
	const comparisons = resolveComparisons(expected, options)

	// Apply the grading by matching the loads. Also mark the loads as correct/incorrect through subfields.
	const matching = compareLoadLists(answer, expected, (_, index) => comparisons[index])
	const subfields = Object.fromEntries(matching.inputMatching.map((match, index) => [index, { correct: match !== undefined }]))

	// If the grading is correct, run a final check to see that there were not two parallel forces at the same point. (If there are two forces at the same point, they must be linearly independent.)
	if (matching.equal) {
		const parallelForces = findParallelForces(answer, expected, comparisons, matching.inputMatching)
		if (parallelForces) {
			parallelForces.forEach(index => { subfields[index] = { correct: false } })
			return { correct: false, note: { code: 'parallelForces' }, subfields }
		}
		return { correct: true, subfields }
	}

	// The grading is not correct. Mark unexpected loads and missing loads.
	const unexpectedIndices = matching.inputMatching.flatMap((match, index) => match === undefined ? [index] : [])
	const missingIndices = matching.solutionMatching.flatMap((match, index) => match === undefined ? [index] : [])

	// Determine the most relevant note to add to the final report.
	const note = diagnoseLoads(answer, expected, unexpectedIndices, missingIndices, comparisons, options.namedPoints)
	return { correct: false, note, subfields }
}

// Infer direction comparisons from the solution's reaction loads. Explicit comparisons take precedence.
function resolveComparisons(expected: readonly Load[], options: FreeBodyDiagramGradingOptions): LoadComparisonOptions[] {
	// Determine the defaults for forces/moments.
	const defaults = resolveLoadComparisonOptions(options, freeBodyDiagramComparisonOptions)

	// Check which loads are reaction loads. Special rules apply for these.
	const { reactionLoads } = options
	const isReaction = (index: number) => reactionLoads === 'all' || reactionLoads?.includes(index)

	// Iterate over the loads and, for each, determine the comparison options.
	return expected.map((load, index) => {
		// If there is a specific setting for this load, then use it.
		const overrides = options.comparisonForLoad?.(load, index)
		const comparison = overrides ? resolveLoadComparisonOptions(overrides, defaults) : defaults
		if (reactionLoads === undefined) return comparison

		// If the load is a reaction load, and there is a second at the same point, then be flexible with directions. Otherwise be more strict.
		const reaction = isReaction(index)
		const hasOtherReactionForce = reaction && isForce(load) && expected.some((other, otherIndex) => otherIndex !== index && isReaction(otherIndex) && isForce(other) && isLoadAtPoint(other, load.position))
		const forceDirection = reaction ? (hasOtherReactionForce && comparison.force.position !== 'sameLine' ? 'ignore' : 'parallel') : 'equal'
		return resolveLoadComparisonOptions({
			force: { direction: overrides?.force?.direction ?? options.force?.direction ?? forceDirection },
			moment: { direction: overrides?.moment?.direction ?? options.moment?.direction ?? (reaction ? 'ignore' : 'equal') },
		}, comparison)
	})
}

// Based on the load grading, determine the most relevant note to add.
function diagnoseLoads(answer: readonly Load[], expected: readonly Load[], unexpected: readonly number[], missing: readonly number[], comparisons: readonly LoadComparisonOptions[], namedPoints: readonly NamedPointInput[] = []): GradingNote<FreeBodyDiagramIssueCode> {
	// On only missing loads, note them.
	if (missing.length > 0 && unexpected.length === 0) {
		const pointName = namedPoints.find(point => isLoadAtPoint(expected[missing[0]], point.position))?.name
		return { code: 'missingLoads', data: { count: missing.length, missingIndices: [...missing], ...(pointName !== undefined && { pointName }) } }
	}

	// On only unexpected loads, note them.
	if (unexpected.length > 0 && missing.length === 0) return { code: 'unexpectedLoads', data: { count: unexpected.length } }

	// If there's one load that's missing and unexpected, it needs to be adjusted. Determine what's up and add a note.
	if (unexpected.length === 1 && missing.length === 1) {
		const code = diagnoseLoad(answer[unexpected[0]], expected[missing[0]], comparisons[missing[0]])
		if (code) return { code, data: { loadIndex: unexpected[0], solutionIndex: missing[0] } }
	}

	// There's a lot that's wrong. Mark it all.
	return { code: 'incorrectLoads', data: { count: unexpected.length, missingIndices: [...missing] } }
}

// One load is wrong and should've been something else. Try to give a hint on what's the issue.
function diagnoseLoad(answer: Load, expected: Load, options: LoadComparisonOptions): FreeBodyDiagramIssueCode | undefined {
	const { differences } = compareLoads(answer, expected, options)
	if (differences.length !== 1) return
	const difference = differences[0]
	switch (difference.type) {
		case 'loadType': return 'incorrectLoadType'
		case 'position': return difference.comparison === 'sameLine' ? 'incorrectForceLine' : 'incorrectLoadPosition'
		case 'direction': return isForce(answer) ? 'incorrectForceDirection' : 'incorrectMomentDirection'
		case 'applicationPointAt': return 'incorrectApplicationPoint'
		case 'openingDirection': return 'incorrectOpeningDirection'
	}
}

// In the given answer, try to find two loads that have unrestricted direction, are connected to the same point and are parallel.
function findParallelForces(answer: readonly Load[], expected: readonly Load[], comparisons: readonly LoadComparisonOptions[], matching: OneToOneMatching): [number, number] | undefined {
	// Find all forces that have an unrestriced direction.
	const unrestrictedForces = answer.flatMap((load, index) => {
		const match = matching[index]
		if (!isForce(load) || match === undefined || comparisons[match].force.direction !== 'ignore') return []
		return [{ index, angle: load.angle, expectedLoad: expected[match] }]
	})

	// See if two loads are connected to the same point. If they are parallel, then we return their indices.
	for (const [index, force] of unrestrictedForces.entries()) {
		const other = unrestrictedForces.find((candidate, candidateIndex) => candidateIndex > index && isLoadAtPoint(candidate.expectedLoad, force.expectedLoad.position) && anglesEqual(candidate.angle, force.angle, Math.PI))
		if (other) return [force.index, other.index]
	}
}
