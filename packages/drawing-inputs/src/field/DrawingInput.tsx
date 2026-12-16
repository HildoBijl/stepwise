import { type ClipboardEvent, type KeyboardEvent, useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { type DrawingHandle, DrawingFigure, resolveDrawingView } from '@step-wise/drawing'
import type { FormDomainValues, FormInputValue, FormInputValues } from '@step-wise/form'
import { useFocusableInput, useInputField, useInputHistory } from '@step-wise/input-components'

import { getSnapLines } from '../snapping/index.ts'
import { type DrawingGesture, type DrawingObjectId, DrawingInputContext, useDrawingGestures } from '../pointer/index.ts'
import { DeleteSelectionButton, SelectionRectangle, SnapGuides } from '../overlays/index.ts'

import { DrawingInputFrame } from './DrawingInputFrame.tsx'
import type { DrawingEdit, DrawingInputEditor, DrawingInputProps } from './types.ts'

type SelectionGesture = Extract<DrawingGesture, { kind: 'select' }>
type DrawingSnapshot<TState> = { inputState: TState, selection: ReadonlySet<DrawingObjectId> }
const noSelection: ReadonlySet<DrawingObjectId> = new Set()

// The DrawingInput component manages the drawing input state, selection, and history of edits, and provides an editor object to its children for interacting with the drawing.
export function DrawingInput<
	TState,
	TValue extends FormInputValue,
	TDomain = unknown,
	TInputs extends FormInputValues = FormInputValues,
	TDomains extends FormDomainValues = FormDomainValues,
>({ fieldId, definition, sectionId, feedbackDependencies, readOnly: fieldReadOnly = false, displayOnly: fieldDisplayOnly = false, disabled = false, ref, DrawingComponent = DrawingFigure, view, maxWidth, alignment = 'center', sx, 'aria-label': label, snappers, applySnapping = true, snapDistance = 20, snapOnDrag = true, selection: selectionOptions, clipboard, onDraw, onGestureStart, onKeyDown, children, style, ...figureProps }: DrawingInputProps<TState, TValue, TDomain, TInputs, TDomains>) {
	const feedbackId = useId()

	/*
	 * Field registration and memory.
	 */

	// Register the input field at the form.
	const { inputState, readOnly, displayOnly, inputValue, feedback, setInputState } = useInputField({ fieldId, definition, sectionId, feedbackDependencies, readOnly: fieldReadOnly, displayOnly: fieldDisplayOnly, disabled })
	const editable = !readOnly && !disabled
	const { focus, blur, focusProps, isFocused } = useFocusableInput<HTMLDivElement>({ disabled: disabled || displayOnly })

	// Set up the drawing ref.
	const drawingRef = useRef<DrawingHandle>(null)
	const setDrawingRef = useCallback((drawing: DrawingHandle | null) => {
		drawingRef.current = drawing
		if (typeof ref === 'function') return ref(drawing)
		if (ref) ref.current = drawing
	}, [ref])

	// Determine the width of the drawing from the provided maxWidth and/or Drawing view.
	const width = useMemo(() => maxWidth ?? resolveDrawingView(view).width, [maxWidth, view])

	/*
	 * Gestures and pointer management.
	 */

	// Determine the snap lines based on the current input state and snapping options.
	const snapLines = useMemo(() => {
		if (!editable || !(typeof applySnapping === 'function' ? applySnapping(inputState) : applySnapping)) return []
		return getSnapLines((typeof snappers === 'function' ? snappers(inputState) : snappers) ?? [])
	}, [editable, inputState, snappers, applySnapping])

	// Set up the drawing gestures, which handle pointer events for drawing and selection.
	const gestures = useDrawingGestures({
		drawingRef,
		editable,
		snapLines,
		snapDistance,
		selectionMode: selectionOptions ? selectionOptions.mode ?? 'noSnap' : 'never',
		onStart(gesture) {
			focus({ preventScroll: true })
			const ids = onGestureStart?.(inputState, gesture)
			if (ids !== undefined) setSelection(ids)
		},
		onFinish(gesture) {
			if (gesture.kind === 'select') setSelectedIds(getSelection(gesture))
			else {
				const edit = onDraw?.(inputState, gesture)
				if (edit) commit(edit)
			}
		},
	})
	const { gesture, pointer } = gestures

	// Determine the guides to show during a drawing gesture, which are the snapped pointer position if applicable.
	const guides = editable && gestures.gestureKind === 'draw' && pointer?.isInside && pointer.isSnapped && (!gesture || snapOnDrag) ? pointer : undefined

	// Handle outside pointer events to blur the input when clicking outside of it.
	const frameRef = focusProps.ref
	useEffect(() => {
		const frame = frameRef.current
		if (!frame || !isFocused) return
		const handleOutsidePointer = (event: PointerEvent) => {
			if (!event.composedPath().includes(frame)) blur()
		}
		frame.ownerDocument.addEventListener('pointerdown', handleOutsidePointer, true)
		return () => frame.ownerDocument.removeEventListener('pointerdown', handleOutsidePointer, true)
	}, [blur, frameRef, isFocused])

	/*
	 * Selection management.
	 */
	// Manage the selection state, which is a set of selected object IDs.
	const [selection, setSelectedIds] = useState(noSelection)
	const setSelection = (ids: Iterable<DrawingObjectId>) => { if (editable) setSelectedIds(new Set(ids)) }
	const getSelection = (gesture: SelectionGesture) => {
		const hits = selectionOptions?.hitTest(inputState, gesture) ?? []
		return new Set(gesture.current.modifiers.shift ? [...selection, ...hits] : hits)
	}

	// Handle deletion.
	const deleteSelected = () => {
		if (!editable || gesture || !selection.size || !selectionOptions?.deleteSelected) return false
		commit({ inputState: selectionOptions.deleteSelected(inputState, selection), selection: noSelection })
		return true
	}
	const showDeleteButton = selectionOptions?.showDeleteButton
	const showDelete = editable && isFocused && !gesture && selection.size > 0 && selectionOptions?.deleteSelected &&
		(typeof showDeleteButton === 'function' ? showDeleteButton(inputState, selection) : showDeleteButton !== false)

	/*
	 * History management.
	 */

	// Manage the history of edits, allowing undo/redo functionality.
	const expectedState = useRef(inputState)
	const restore = ({ inputState, selection }: DrawingSnapshot<TState>) => {
		expectedState.current = inputState
		setInputState(() => inputState)
		setSelectedIds(selection)
	}
	const history = useInputHistory<DrawingSnapshot<TState>>({ restore, areSnapshotsEqual: (a, b) => Object.is(a.inputState, b.inputState) })
	const commit = (edit: DrawingEdit<TState>) => {
		if (!editable) return
		const nextSelection = edit.selection === undefined ? selection : new Set(edit.selection)
		const after = { inputState: edit.inputState, selection: nextSelection }
		if (Object.is(inputState, edit.inputState)) {
			setSelectedIds(nextSelection)
			return
		}
		history.recordEdit({ before: { inputState, selection }, after, kind: 'atomic' })
		restore(after)
	}

	// An external replacement (such as inserting the solution) starts a new edit history.
	const resetOnReplacement = useEffectEvent(() => {
		if (Object.is(expectedState.current, inputState)) return
		expectedState.current = inputState
		setSelectedIds(noSelection)
		history.reset()
		gestures.cancel()
	})
	useLayoutEffect(() => { resetOnReplacement() }, [inputState])

	// Undo/redo functions, which are disabled during an active gesture.
	const undo = () => editable && !gesture && history.undo()
	const redo = () => editable && !gesture && history.redo()

	/*
	 * Keyboard and clipboard handling.
	 */

	// Listen for relevant keyboard events.
	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		// Ignore events that are not relevant for the drawing input, such as when the input is not editable, when the event target is not the drawing input itself, or when the event has already been handled.
		if (!editable || event.target !== event.currentTarget || event.defaultPrevented) return
		onKeyDown?.(event, editor)
		if (event.defaultPrevented || event.nativeEvent.isComposing) return

		// Handle escape to cancel an active gesture.
		if (event.key === 'Escape' && gesture) {
			event.preventDefault()
			gestures.cancel()
			return
		}
		if (gesture || history.handleKeyDown(event)) return

		// Handle selection shortcuts: Ctrl/Cmd+A to select all, Escape or Ctrl/Cmd+D to clear selection, Delete/Backspace to delete selected objects.
		const shortcut = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey
		const key = event.key.toLowerCase()
		if (selectionOptions && shortcut && key === 'a') {
			event.preventDefault()
			setSelection(selectionOptions.getIds(inputState))
		} else if (selectionOptions && (key === 'escape' || (shortcut && key === 'd'))) {
			event.preventDefault()
			setSelectedIds(noSelection)
		} else if ((key === 'delete' || key === 'backspace') && deleteSelected()) {
			event.preventDefault()
		}
	}

	// Set up clipboard event handlers for copy, cut, and paste, which interact with the selection and the clipboard options provided to the drawing input.
	const handlesClipboardEvent = (event: ClipboardEvent<HTMLDivElement>) => !event.defaultPrevented && event.target === event.currentTarget
	const handleCopy = (event: ClipboardEvent<HTMLDivElement>) => {
		if (!handlesClipboardEvent(event) || selection.size === 0) return false
		const text = clipboard?.copy?.(inputState, selection)
		if (!text) return false
		event.clipboardData.setData('text/plain', text)
		event.preventDefault()
		return true
	}
	const handleCut = (event: ClipboardEvent<HTMLDivElement>) => {
		if (editable && selectionOptions?.deleteSelected && handleCopy(event)) deleteSelected()
	}
	const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
		if (!editable || !handlesClipboardEvent(event)) return
		const edit = clipboard?.paste?.(inputState, event.clipboardData.getData('text/plain'))
		if (!edit) return
		event.preventDefault()
		commit(edit)
	}
	const clipboardHandlers = clipboard && !disabled && !gesture ? { onCopy: handleCopy, onCut: handleCut, onPaste: handlePaste } : undefined

	/*
	 * Finalization/rendering.
	 */

	// Set up the editor object, which provides the current state, selection, and functions for interacting with the drawing input to the children function.
	const editor: DrawingInputEditor<TState, TValue> = {
		pointer, gesture, active: isFocused, readOnly: !editable,
		snapLines, snapClientPosition: gestures.snapClientPosition, snapDrawingPosition: gestures.snapDrawingPosition,
		focus: () => focus({ preventScroll: true }), cancelGesture: gestures.cancel,
		inputState, inputValue, feedback, selection,
		previewSelection: gesture?.kind === 'select' ? getSelection(gesture) : selection,
		setSelection, commit, undo, redo, canUndo: editable && history.canUndo, canRedo: editable && history.canRedo,
	}

	// Render the drawing input frame, which includes the border, feedback icon, controls, and the drawing component with its children. Also include the selection rectangle and snap guides if applicable.
	return <DrawingInputFrame
		width={width}
		alignment={alignment}
		sx={sx}
		feedback={feedback}
		feedbackId={feedbackId}
		active={isFocused && editable}
		focusProps={displayOnly ? { role: 'group', 'aria-label': label } : {
			...focusProps,
			...clipboardHandlers,
			role: 'group',
			'aria-label': label,
			'aria-disabled': disabled || undefined,
			onKeyDown: handleKeyDown,
			onBlur: event => {
				focusProps.onBlur(event)
				if (event.currentTarget.contains(event.relatedTarget)) return
				setSelectedIds(noSelection)
				gestures.cancel()
			},
		}}
		controls={showDelete && <DeleteSelectionButton label={selectionOptions.deleteLabel ?? 'Delete selection'} onDelete={() => {
			focus({ preventScroll: true })
			deleteSelected()
		}} />}
	>
		<DrawingComponent {...figureProps} {...(!displayOnly && gestures.pointerProps)} ref={setDrawingRef} view={view} maxWidth="none"
			style={{ ...style, touchAction: editable ? 'none' : undefined, cursor: editable ? gestures.cursor : undefined, userSelect: 'none' }}>
			<DrawingInputContext value={editor}>
				{typeof children === 'function' ? children(editor) : children}
				{guides && <SnapGuides pointer={guides} />}
				{editable && gesture?.kind === 'select' && <SelectionRectangle rectangle={gesture.rectangle} />}
			</DrawingInputContext>
		</DrawingComponent>
	</DrawingInputFrame>
}
