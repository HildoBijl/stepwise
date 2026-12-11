import type { DrawingCoordinateSystem } from '@step-wise/drawing'
import { type Vector, Rectangle } from '@step-wise/geometry'

import type { DrawingPointer, DrawingSelectionMode } from './types.ts'

// Determine whether a box selection should be started, based on the selection mode and the pointer's snapping state.
export function shouldStartBoxSelection(mode: DrawingSelectionMode, pointer: DrawingPointer): boolean {
	return mode === 'always' || (mode === 'noSnap' && !pointer.isSnapped) || (mode === 'noDoubleSnap' && !pointer.isSnappedTwice)
}

// Based on a start and end dragging coordinates, get the selection rectangle by clamping it to within the drawing.
export function getSelectionRectangle(start: Vector, end: Vector, coordinates: DrawingCoordinateSystem): Rectangle {
	return new Rectangle(coordinates.clampDrawingPosition(start), coordinates.clampDrawingPosition(end))
}
