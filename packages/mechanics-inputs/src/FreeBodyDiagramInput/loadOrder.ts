import { type Load, type SerializedLoad, ForceType, serializeLoad } from '@step-wise/engineering-mechanics'
import { type FreeBodyDiagramInputValue, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

export function normalizeLoads(loads: Load[]): FreeBodyDiagramInputValue {
	const input = freeBodyDiagramInputValueAdapter.toInputValue(loads)
	return { ...input, value: input.value.toSorted(compareLoadsForInput) }
}

// Externally supplied values may still be in the order they were drawn.
export function areDiagramInputValuesEqual(first: FreeBodyDiagramInputValue, second: FreeBodyDiagramInputValue): boolean {
	if (first.value.length !== second.value.length) return false
	if (first.value.every((load, index) => compareLoadsForInput(load, second.value[index]) === 0)) return true

	const orderedFirst = first.value.toSorted(compareLoadsForInput)
	const orderedSecond = second.value.toSorted(compareLoadsForInput)
	return orderedFirst.every((load, index) => compareLoadsForInput(load, orderedSecond[index]) === 0)
}

export function getFeedbackIndices(loads: readonly Load[], input: FreeBodyDiagramInputValue): number[] {
	const drawOrder = getOrderedIndices(loads.map(serializeLoad))
	const inputOrder = getOrderedIndices(input.value)
	const inputIndices: number[] = []
	drawOrder.forEach((drawIndex, index) => { inputIndices[drawIndex] = inputOrder[index] })
	return inputIndices
}

function getOrderedIndices(loads: readonly SerializedLoad[]): number[] {
	return loads.map((_, index) => index).sort((a, b) => compareLoadsForInput(loads[a], loads[b]))
}

// Compare the stored properties exactly. The grader may use more permissive rules.
function compareLoadsForInput(first: SerializedLoad, second: SerializedLoad): number {
	const positionOrder = first.position[0] - second.position[0] || first.position[1] - second.position[1]
	if (first.type === ForceType) {
		if (second.type !== ForceType) return -1
		return positionOrder || first.angle - second.angle ||
			Number((first.applicationPointAt ?? 'end') === 'end') - Number((second.applicationPointAt ?? 'end') === 'end') ||
			(first.relativeMagnitude ?? 1) - (second.relativeMagnitude ?? 1)
	}
	if (second.type === ForceType) return 1
	return positionOrder || Number(first.clockwise) - Number(second.clockwise) || (first.openingDirection ?? 0) - (second.openingDirection ?? 0)
}
