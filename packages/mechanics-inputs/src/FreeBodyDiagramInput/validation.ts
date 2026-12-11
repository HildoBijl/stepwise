import { type Load, isLoadAtPoint, isMoment, loadsEqual } from '@step-wise/engineering-mechanics'
import type { VectorLike } from '@step-wise/geometry'

type ValidationIssue = {
	readonly code: 'required' | 'momentsNotAllowed' | 'duplicateLoads' | 'unconnectedLoads'
	readonly loadIndices: readonly number[]
}

export function validateLoads(
	loads: readonly Load[],
	{ required, allowMoments, allowedPoints }: { required: boolean, allowMoments: boolean, allowedPoints?: readonly VectorLike[] },
): ValidationIssue | undefined {
	if (required && !loads.length) return { code: 'required', loadIndices: [] }
	if (!allowMoments) {
		const loadIndices = loads.flatMap((load, index) => isMoment(load) ? [index] : [])
		if (loadIndices.length) return { code: 'momentsNotAllowed', loadIndices }
	}

	const duplicates = new Set<number>()
	loads.forEach((load, index) => {
		for (let previous = 0; previous < index; previous++) {
			if (!loadsEqual(load, loads[previous])) continue
			duplicates.add(previous)
			duplicates.add(index)
		}
	})
	if (duplicates.size) return { code: 'duplicateLoads', loadIndices: [...duplicates] }

	if (allowedPoints) {
		const loadIndices = loads.flatMap((load, index) => allowedPoints.some(point => isLoadAtPoint(load, point)) ? [] : [index])
		if (loadIndices.length) return { code: 'unconnectedLoads', loadIndices }
	}
}
