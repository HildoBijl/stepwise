import { type Load, isLoadAtPoint, isMoment, loadsEqual } from '@step-wise/engineering-mechanics'
import type { VectorLike } from '@step-wise/geometry'

type ValidationIssue = {
	readonly code: 'required' | 'momentsNotAllowed' | 'duplicateLoads' | 'unconnectedLoads'
	readonly loadIndices: readonly number[]
}

// Validate the loads in a free body diagram input. Returns a ValidationIssue if there is an issue, or undefined if the loads are valid.
export function validateLoads(
	loads: readonly Load[],
	{ required, allowMoments, allowedPoints }: { required: boolean, allowMoments: boolean, allowedPoints?: readonly VectorLike[] },
): ValidationIssue | undefined {
	// Check if the loads are required and if there are no loads
	if (required && !loads.length) return { code: 'required', loadIndices: [] }

	// Check if moments are allowed and if there are any moments in the loads
	if (!allowMoments) {
		const loadIndices = loads.flatMap((load, index) => isMoment(load) ? [index] : [])
		if (loadIndices.length) return { code: 'momentsNotAllowed', loadIndices }
	}

	// Check for duplicate loads
	const duplicates = new Set<number>()
	loads.forEach((load, index) => {
		for (let previous = 0; previous < index; previous++) {
			if (!loadsEqual(load, loads[previous])) continue
			duplicates.add(previous)
			duplicates.add(index)
		}
	})
	if (duplicates.size) return { code: 'duplicateLoads', loadIndices: [...duplicates] }

	// Check if all loads are connected to allowed points
	if (allowedPoints) {
		const loadIndices = loads.flatMap((load, index) => allowedPoints.some(point => isLoadAtPoint(load, point)) ? [] : [index])
		if (loadIndices.length) return { code: 'unconnectedLoads', loadIndices }
	}
}
