import type { Line, Rectangle, VectorLike } from '@step-wise/geometry'

import type { SnappedPosition } from '../snapping/index.ts'

/*
 * Settings.
 */

// Upon dragging, define when a selection rectangle should be started. Never, only on non-snapped pointers, only on non-double-snapped pointers, or always (even on snapped pointers).
export type DrawingSelectionMode = 'never' | 'noSnap' | 'noDoubleSnap' | 'always'

/*
 * Pointer info.
 */

export type DrawingModifiers = { readonly alt: boolean, readonly ctrl: boolean, readonly meta: boolean, readonly shift: boolean }

export type DrawingPointer = SnappedPosition & {
	readonly pointerType: string
	readonly modifiers: DrawingModifiers
}

export type DrawingGesture =
	| { readonly kind: 'draw', readonly start: DrawingPointer, readonly current: DrawingPointer }
	| { readonly kind: 'select', readonly start: DrawingPointer, readonly current: DrawingPointer, readonly rectangle: Rectangle }

/*
 * Context.
 */

export type DrawingObjectId = string | number

export type DrawingInputContextValue = {
	readonly pointer: DrawingPointer | undefined
	readonly gesture: DrawingGesture | undefined
	readonly active: boolean
	readonly readOnly: boolean
	readonly snapLines: readonly Line[]
	readonly snapClientPosition: (position: VectorLike) => SnappedPosition | undefined
	readonly snapDrawingPosition: (position: VectorLike) => SnappedPosition | undefined
	readonly focus: () => void
	readonly cancelGesture: () => void
}
