import { type PointerEvent, type RefObject, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'

import type { DrawingHandle } from '@step-wise/drawing'
import { type Line, type VectorLike, Vector } from '@step-wise/geometry'

import { snapPosition } from '../snapping/index.ts'

import type { DrawingGesture, DrawingPointer, DrawingSelectionMode } from './types.ts'
import { getSelectionRectangle, shouldStartBoxSelection } from './selection.ts'

type Options = {
	drawingRef: RefObject<DrawingHandle | null>
	editable: boolean
	snapLines: readonly Line[]
	snapDistance: number
	selectionMode: DrawingSelectionMode
	onStart: (gesture: DrawingGesture) => void
	onFinish: (gesture: DrawingGesture) => void
}

// Track the pointer, snap positions, and manage drawing and selection gestures.
export function useDrawingGestures({ drawingRef, editable, snapLines, snapDistance, selectionMode, onStart, onFinish }: Options) {
	/*
	 * Memory.
	 */

	// State and refs for tracking the current pointer, gesture, and active pointer session.
	const [pointer, setPointer] = useState<DrawingPointer>()
	const [gesture, setGesture] = useState<DrawingGesture>()
	const active = useRef<{ id: number, element: HTMLDivElement, gesture: DrawingGesture } | undefined>(undefined)

	/*
	 * Helper functions.
	 */

	// Helper function to read and snap a position based on the specified coordinate space (client or drawing).
	const readPosition = (position: VectorLike, space: 'client' | 'drawing') => {
		const drawing = drawingRef.current
		const bounds = drawing?.element?.getBoundingClientRect()
		if (!drawing || !bounds || bounds.width <= 0 || bounds.height <= 0) return undefined
		const { coordinateSystem } = drawing
		const clientPosition = space === 'client' ? new Vector(position) : coordinateSystem.drawingToClient(position, bounds)
		return snapPosition(clientPosition, snapLines, coordinateSystem, bounds, snapDistance)
	}

	// Helper function to read the pointer event and create a DrawingPointer object, including snapping information.
	const readPointer = (event: PointerEvent<HTMLDivElement>): DrawingPointer | undefined => {
		const position = readPosition([event.clientX, event.clientY], 'client')
		if (!position) return undefined
		return {
			...position,
			pointerType: event.pointerType,
			modifiers: { alt: event.altKey, ctrl: event.ctrlKey, meta: event.metaKey, shift: event.shiftKey },
		}
	}

	const getGestureKind = (pointer: DrawingPointer): DrawingGesture['kind'] =>
		shouldStartBoxSelection(selectionMode, pointer) ? 'select' : 'draw'

	// Helper function to update the current gesture based on the kind of gesture, start pointer, and current pointer.
	const updateGesture = (kind: DrawingGesture['kind'], start: DrawingPointer, current: DrawingPointer): DrawingGesture => {
		if (kind === 'draw') return { kind, start, current }
		const rectangle = getSelectionRectangle(start.position, current.position, drawingRef.current!.coordinateSystem)
		return { kind, start, current, rectangle }
	}

	// Cancel the current gesture and reset the pointer state.
	const cancel = () => {
		const session = active.current
		active.current = undefined
		setGesture(undefined)
		setPointer(undefined)
		if (session?.element.hasPointerCapture?.(session.id)) session.element.releasePointerCapture(session.id)
	}

	/*
	 * Event handlers.
	 */

	// Start a drawing or selection gesture on pointer down.
	const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
		// Ignore events that cannot start a gesture.
		if (!editable || event.defaultPrevented) return
		if (active.current) {
			if (event.pointerId !== active.current.id) cancel()
			return
		}
		if (event.button !== 0 || event.isPrimary === false) return
		if (event.target instanceof Element && event.target.closest('button, input, select, textarea, a[href], [contenteditable="true"]')) return
		const start = readPointer(event)
		if (!start?.isInside) return

		// Capture the pointer and initialize the gesture state.
		event.preventDefault()
		const first = updateGesture(getGestureKind(start), start, start)
		active.current = { id: event.pointerId, element: event.currentTarget, gesture: first }
		event.currentTarget.setPointerCapture?.(event.pointerId)
		setPointer(start)
		setGesture(first)
		onStart(first)
	}

	// Handle pointer move events, updating the current pointer and gesture state as the pointer moves.
	const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
		const session = active.current
		if (!editable || (session && event.pointerId !== session.id) || event.isPrimary === false) return
		if (!session && event.defaultPrevented) { // The drawing child has handled the hover, so we don't update the pointer state.
			setPointer(undefined)
			return
		}
		const next = readPointer(event)
		setPointer(next)
		if (next && session) setGesture(updateGesture(session.gesture.kind, session.gesture.start, next))
	}

	// Handle pointer up events, finalizing the gesture and calling the onFinish callback.
	const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
		const session = active.current
		if (!session || session.id !== event.pointerId) return
		const end = editable ? readPointer(event) : undefined
		cancel()
		if (!end) return
		if (end.pointerType === 'mouse' && end.isInside) setPointer(end)
		onFinish(updateGesture(session.gesture.kind, session.gesture.start, end))
	}

	// Cancel the gesture when the pointer is lost or the gesture is interrupted.
	const onPointerCancel = (event: PointerEvent<HTMLDivElement>) => {
		if (active.current?.id === event.pointerId) cancel()
	}

	/*
	 * Finalization.
	 */

	// Discard the gesture (selection or drawing) when switching to read-only.
	const cancelIfLocked = useEffectEvent(() => { if (!editable) cancel() })
	useLayoutEffect(() => { cancelIfLocked() }, [editable])

	// While hovering, show the kind of gesture that a pointer down would start.
	const gestureKind = gesture?.kind ?? (pointer && getGestureKind(pointer))

	// Return the current pointer, gesture, and pointer handlers for the drawing input.
	return {
		pointer,
		gesture,
		gestureKind,
		cancel,
		snapClientPosition: (position: VectorLike) => readPosition(position, 'client'),
		snapDrawingPosition: (position: VectorLike) => readPosition(position, 'drawing'),
		cursor: gestureKind === 'select' ? 'crosshair' : 'pointer',
		pointerProps: {
			onPointerDown,
			onPointerMove,
			onPointerUp,
			onPointerCancel,
			onLostPointerCapture: onPointerCancel,
			onPointerLeave: () => { if (!active.current) setPointer(undefined) },
		},
	}
}
