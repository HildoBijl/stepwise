import { ensureString, isPlainObject } from '@step-wise/js-utils'
import { type Rectangle, type Transformation, type Vector, type VectorLike, Vector as VectorClass, ensureVector, isVectorLike } from '@step-wise/geometry'

import type { DrawingCoordinateSystem } from '../transforms/index.ts'

import { anchors, type Anchor, type NamedAnchor } from './anchors.ts'

/*
 * Types.
 */

export type DrawingPosition = {
	position: VectorLike
	pixelOffset?: VectorLike
}

export type PixelPosition = {
	pixelPosition: VectorLike
}

export type TargetPosition = {
	target: string
	anchor?: Anchor
	pixelOffset?: VectorLike
}

export type CalculatedPosition = {
	positions: readonly Position[]
	calculate: (positions: readonly Vector[]) => VectorLike
}

export type Position = VectorLike | DrawingPosition | PixelPosition | TargetPosition | CalculatedPosition

export type GetDrawingTargetBounds = (target: string) => Rectangle | undefined

/*
 * Resolution functions.
 */

// Generally, resolve a position to a Vector in the pixel coordinate system.
export function resolvePosition(position: Position, coordinateSystem: DrawingCoordinateSystem, getTargetBounds?: GetDrawingTargetBounds, contentTransform?: Transformation): Vector | undefined {
	// If the position is a vector-like object, treat it as a drawing position and resolve it accordingly.
	if (isVectorLike(position)) return resolveDrawingPosition({ position }, coordinateSystem, contentTransform)

	// Check which type of position is provided.
	if (!isPlainObject(position)) throw new Error('Invalid position: expected a drawing position, a pixel position, a target position, a calculated position, or a two-dimensional vector.')
	const hasPosition = 'position' in position
	const hasPixelPosition = 'pixelPosition' in position
	const hasTarget = 'target' in position
	const isCalculated = 'positions' in position || 'calculate' in position
	if (Number(hasPosition) + Number(hasPixelPosition) + Number(hasTarget) + Number(isCalculated) !== 1) throw new Error('Invalid position: expected exactly one drawing position, pixel position, target position, or calculated position.')

	// Resolve the position based on its type.
	if (hasPosition) return resolveDrawingPosition(position as DrawingPosition, coordinateSystem, contentTransform)
	if (hasPixelPosition) return resolvePixelPosition(position as PixelPosition, coordinateSystem)
	if (hasTarget) return resolveTargetPosition(position as TargetPosition, coordinateSystem, getTargetBounds)
	return resolveCalculatedPosition(position as CalculatedPosition, coordinateSystem, getTargetBounds, contentTransform)
}

// For a drawing position, convert the drawing coordinates to pixel coordinates.
function resolveDrawingPosition(position: DrawingPosition, coordinateSystem: DrawingCoordinateSystem, contentTransform?: Transformation): Vector {
	const drawingPosition = ensureVector(position.position, { dimension: 2 })
	const pixelPosition = coordinateSystem.drawingToPixel(contentTransform?.transform(drawingPosition) ?? drawingPosition)
	const pixelOffset = position.pixelOffset === undefined ? undefined : ensureVector(position.pixelOffset, { dimension: 2 })
	return pixelOffset ? pixelPosition.add(pixelOffset) : pixelPosition
}

// For a pixel position, simply return the pixel coordinates.
function resolvePixelPosition(position: PixelPosition, _coordinateSystem: DrawingCoordinateSystem): Vector {
	return ensureVector(position.pixelPosition, { dimension: 2 })
}

// For a target position, convert its render bounds and resolve its anchor in pixel coordinates.
function resolveTargetPosition(position: TargetPosition, coordinateSystem: DrawingCoordinateSystem, getTargetBounds?: GetDrawingTargetBounds): Vector | undefined {
	// Get the bounds from the target.
	const target = ensureString(position.target, { nonEmpty: true })
	const renderBounds = getTargetBounds?.(target)
	if (!renderBounds) return undefined
	const bounds = coordinateSystem.renderToPixelTransformation.transform(renderBounds)

	// Resolve and apply the anchor.
	const anchor = resolveAnchor(position.anchor ?? anchors.center, coordinateSystem)
	const resolved = new VectorClass([
		bounds.min.x + (anchor.x + 1) * bounds.width / 2,
		bounds.min.y + (anchor.y + 1) * bounds.height / 2,
	])

	// Apply any pixel offset if provided.
	if (position.pixelOffset === undefined) return resolved
	return resolved.add(ensureVector(position.pixelOffset, { dimension: 2 }))
}


// For a calculated position, resolve all the individual positions and then apply the provided calculation function.
function resolveCalculatedPosition(position: CalculatedPosition, coordinateSystem: DrawingCoordinateSystem, getTargetBounds?: GetDrawingTargetBounds, contentTransform?: Transformation): Vector | undefined {
	if (!Array.isArray(position.positions) || position.positions.length === 0) throw new Error('Invalid calculated position: expected a non-empty positions array.')
	if (typeof position.calculate !== 'function') throw new Error('Invalid calculated position: expected a calculate function.')
	const resolvedPositions: Vector[] = []
	for (const input of position.positions) {
		const resolved = resolvePosition(input, coordinateSystem, getTargetBounds, contentTransform)
		if (!resolved) return undefined
		resolvedPositions.push(resolved)
	}
	return ensureVector(position.calculate(resolvedPositions), { dimension: 2 })
}

/*
 * Collecting position targets.
 */

// Collect all unique target names from a position, including nested positions in calculated positions.
export function getPositionTargets(position: Position): string[] {
	const targets = new Set<string>()
	collectPositionTargets(position, targets)
	return [...targets]
}

// Recursively collect target names from a position and its nested positions.
function collectPositionTargets(position: Position, targets: Set<string>): void {
	if (isVectorLike(position) || !isPlainObject(position)) return
	if ('target' in position) {
		targets.add(ensureString(position.target, { nonEmpty: true }))
		return
	}
	if ('positions' in position && Array.isArray(position.positions)) position.positions.forEach(input => { collectPositionTargets(input as Position, targets) })
}

/*
 * Anchor resolution.
 */

// Resolve an anchor to a vector in the pixel coordinate system, taking into account its configured y-direction.
export function resolveAnchor(anchor: Anchor, coordinateSystem: DrawingCoordinateSystem): Vector {
	if (typeof anchor === 'string') {
		const coordinates = namedAnchorCoordinates[anchor as NamedAnchor]
		if (!coordinates) throw new Error(`Invalid Drawing anchor: received "${anchor}".`)
		const vector = new VectorClass(coordinates)
		return coordinateSystem.yDirection === 'up' ? new VectorClass(vector.x, -vector.y) : vector
	}
	return ensureVector(anchor, { dimension: 2 })
}

// A mapping of named anchors to their corresponding vector coordinates when the pixel y-direction is down.
const namedAnchorCoordinates: Record<NamedAnchor, VectorLike> = {
	center: [0, 0],
	left: [-1, 0],
	right: [1, 0],
	top: [0, -1],
	bottom: [0, 1],
	topLeft: [-1, -1],
	topRight: [1, -1],
	bottomLeft: [-1, 1],
	bottomRight: [1, 1],
}
