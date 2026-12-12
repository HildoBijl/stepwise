import { type Load, type SerializedLoad, ForceType, serializeLoad } from '@step-wise/engineering-mechanics'
import { type FreeBodyDiagramInputValue, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

// Normalize the loads in a free body diagram input. This ensures that the loads are in a consistent order for comparison and validation.
export function normalizeLoads(loads: Load[]): FreeBodyDiagramInputValue {
	const input = freeBodyDiagramInputValueAdapter.toInputValue(loads)
	return { ...input, value: input.value.toSorted(compareLoadsForInput) }
}

// Compare two FreeBodyDiagramInputValues for equality. This checks if the loads are the same, regardless of order. It's strict, not used for grading but only for input comparison reasons.
export function areDiagramInputValuesEqual(first: FreeBodyDiagramInputValue, second: FreeBodyDiagramInputValue): boolean {
	// Check base cases: on different lengths give false, and on already sorted equal arrays give true.
	if (first.value.length !== second.value.length) return false
	if (first.value.every((load, index) => compareLoadsForInput(load, second.value[index]) === 0)) return true

	// Sort both load arrays and compare them element-wise.
	const orderedFirst = first.value.toSorted(compareLoadsForInput)
	const orderedSecond = second.value.toSorted(compareLoadsForInput)
	return orderedFirst.every((load, index) => compareLoadsForInput(load, orderedSecond[index]) === 0)
}

// Get the indices of the loads in the input value that correspond to the loads in the drawing. This is used for feedback and validation.
export function getFeedbackIndices(loads: readonly Load[], input: FreeBodyDiagramInputValue): number[] {
	const drawOrder = getOrderedIndices(loads.map(serializeLoad))
	const inputOrder = getOrderedIndices(input.value)
	const inputIndices: number[] = []
	drawOrder.forEach((drawIndex, index) => { inputIndices[drawIndex] = inputOrder[index] })
	return inputIndices
}

// Get the indices of the loads in the input value that correspond to the loads in the drawing. This is used for feedback and validation.
function getOrderedIndices(loads: readonly SerializedLoad[]): number[] {
	return loads.map((_, index) => index).sort((a, b) => compareLoadsForInput(loads[a], loads[b]))
}

// Compared two loads for ordering: return -1 if first < second, 0 if first == second, 1 if first > second. The order is determined by position, type, and other properties.
function compareLoadsForInput(first: SerializedLoad, second: SerializedLoad): number {
	// First compare the position.
	const positionOrder = first.position[0] - second.position[0] || first.position[1] - second.position[1]

	// For forces, compare the angle, application point, and relative magnitude. 
	if (first.type === ForceType) {
		if (second.type !== ForceType) return -1 // Forces come before moments.
		return positionOrder || first.angle - second.angle ||
			Number((first.applicationPointAt ?? 'end') === 'end') - Number((second.applicationPointAt ?? 'end') === 'end') ||
			(first.relativeMagnitude ?? 1) - (second.relativeMagnitude ?? 1)
	}
	if (second.type === ForceType) return 1 // Moments come after forces.

	// For moments, compare the clockwise property and opening direction.
	return positionOrder || Number(first.clockwise) - Number(second.clockwise) || (first.openingDirection ?? 0) - (second.openingDirection ?? 0)
}
