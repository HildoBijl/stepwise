// @vitest-environment jsdom

import { createRef } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { createTheme } from '@mui/material/styles'

import type { DrawingHandle, DrawingView } from '@step-wise/drawing'
import { type FormFieldDefinition, FormProvider, createFormStore } from '@step-wise/form'

import type { DrawingSelectionMode } from '../pointer/index.ts'

import { DrawingInput } from './DrawingInput.tsx'

const view: DrawingView = { type: 'identity', width: 200, height: 100 }
const definition: FormFieldDefinition<number[], number[]> = {
	defaultInputValue: [],
	normalizeInput: value => value,
	hydrateInput: value => value,
}

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

function renderDrawing(readOnly = false, selectionMode?: DrawingSelectionMode, formReadOnly = false) {
	const store = createFormStore({ interpretInputValue: value => value, onSubmit: () => {} })
	const drawing = createRef<DrawingHandle>()
	const onDraw = vi.fn((state: number[]) => ({ inputState: [...state, 50], selection: [state.length] }))
	render(<FormProvider store={store} readOnly={formReadOnly}>
		<DrawingInput
			aria-label="Drawing" fieldId="drawing" definition={definition} view={view} readOnly={readOnly} ref={drawing}
			data-testid="drawing-figure"
			snappers={[[25, 25]]} onDraw={onDraw}
			clipboard={{
				copy: (state, selected) => state.filter((_, index) => selected.has(index)).join(','),
				paste: (state, text) => /^\d+$/.test(text) ? { inputState: [...state, Number(text)], selection: [state.length] } : undefined,
			}}
			selection={{
				mode: selectionMode,
				getIds: state => state.keys(),
				hitTest: (state, { rectangle }) => state.flatMap((x, index) => rectangle.containsPoint([x, 25]) ? [index] : []),
				deleteSelected: (state, selected) => state.filter((_, index) => !selected.has(index)),
			}}
		>
			{({ gesture, previewSelection }) => <output data-testid="gesture-preview">{gesture?.kind ?? 'idle'}:{[...previewSelection].join(',')}</output>}
		</DrawingInput>
		<button type="button">Outside</button>
	</FormProvider>)
	vi.spyOn(drawing.current!.element!, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 100))
	const frame = screen.getByRole('group', { name: 'Drawing' })
	return { store, frame, surface: drawing.current!.element!, onDraw, readGesturePreview: () => screen.getByTestId('gesture-preview').textContent }
}

const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 }
const touch = { pointerId: 2, pointerType: 'touch', isPrimary: true, button: 0 }

it('exposes the drawing surface color for labels inside the field', () => {
	const { frame } = renderDrawing()
	expect(getComputedStyle(frame).getPropertyValue('--drawing-input-background')).toBe(createTheme().palette.background.paper)
})

it('shows snap guides only where the pointer would start or continue a drawing gesture', () => {
	const { surface, readGesturePreview } = renderDrawing(false, 'noDoubleSnap')
	const figure = screen.getByTestId('drawing-figure')
	const singleSnap = { ...mouse, clientX: 25, clientY: 60 }
	const doubleSnap = { ...mouse, clientX: 25, clientY: 25 }
	const guideCount = () => surface.querySelectorAll('svg path').length
	const hasMarker = () => !!surface.querySelector('svg rect[fill="none"]')

	fireEvent.pointerMove(surface, singleSnap)
	expect(figure.style.cursor).toBe('crosshair')
	expect(guideCount()).toBe(0)
	expect(hasMarker()).toBe(false)
	fireEvent.pointerDown(surface, singleSnap)
	expect(readGesturePreview()).toBe('select:')
	fireEvent.pointerMove(surface, doubleSnap)
	expect(guideCount()).toBe(0)
	fireEvent.pointerUp(surface, doubleSnap)

	expect(figure.style.cursor).toBe('pointer')
	expect(guideCount()).toBe(2)
	expect(hasMarker()).toBe(true)
	fireEvent.pointerDown(surface, doubleSnap)
	expect(readGesturePreview()).toBe('draw:')
	fireEvent.pointerMove(surface, singleSnap)
	expect(guideCount()).toBe(1)
	expect(hasMarker()).toBe(true)
})

it('previews a drawing and commits it only when the captured pointer is released', () => {
	const { store, frame, surface, onDraw, readGesturePreview } = renderDrawing()
	fireEvent.pointerDown(surface, { ...mouse, clientX: 26, clientY: 28 })
	expect(document.activeElement).toBe(frame)
	expect(readGesturePreview()).toBe('draw:')
	fireEvent.pointerMove(surface, { ...mouse, clientX: 65, clientY: 60 })
	expect(store.getSnapshot().inputValues.drawing).toEqual([])
	expect(onDraw).not.toHaveBeenCalled()

	fireEvent.pointerUp(surface, { ...mouse, clientX: 65, clientY: 60 })
	expect(store.getSnapshot().inputValues.drawing).toEqual([50])
	expect(onDraw.mock.calls).toHaveLength(1)
	expect(readGesturePreview()).toBe('idle:0')
})

it('commits nothing when touch is canceled and ignores releases from other pointers', () => {
	const { store, surface, onDraw, readGesturePreview } = renderDrawing()
	fireEvent.pointerDown(surface, { ...touch, clientX: 25, clientY: 25 })
	fireEvent.pointerUp(surface, { ...mouse, clientX: 70, clientY: 70 })
	expect(readGesturePreview()).toBe('draw:')
	fireEvent.pointerCancel(surface, touch)
	fireEvent.pointerUp(surface, { ...touch, clientX: 70, clientY: 70 })
	expect(readGesturePreview()).toBe('idle:')
	expect(store.getSnapshot().inputValues.drawing).toEqual([])
	expect(onDraw).not.toHaveBeenCalled()
})

it('keeps rectangle selection local and restores a deletion via undo and redo', () => {
	const { store, frame, surface, readGesturePreview } = renderDrawing()
	act(() => store.setFieldInputValue('drawing', [50, 90]))
	const original = store.getSnapshot().inputValues.drawing
	fireEvent.pointerDown(surface, { ...mouse, clientX: 70, clientY: 60 })
	fireEvent.pointerMove(surface, { ...mouse, clientX: 44, clientY: 18 })
	expect(readGesturePreview()).toBe('select:0')
	fireEvent.pointerUp(surface, { ...mouse, clientX: 44, clientY: 18 })
	expect(readGesturePreview()).toBe('idle:0')
	expect(store.getSnapshot().inputValues.drawing).toBe(original)

	fireEvent.click(screen.getByRole('button', { name: 'Delete selection' }))
	expect(store.getSnapshot().inputValues.drawing).toEqual([90])
	fireEvent.keyDown(frame, { key: 'z', ctrlKey: true })
	expect(store.getSnapshot().inputValues.drawing).toBe(original)
	expect(readGesturePreview()).toBe('idle:0')
	fireEvent.keyDown(frame, { key: 'z', ctrlKey: true, shiftKey: true })
	expect(store.getSnapshot().inputValues.drawing).toEqual([90])
})

it('clears selection on an outside pointer down and resets history after a form overwrite', () => {
	const { store, frame, surface, readGesturePreview } = renderDrawing()
	fireEvent.pointerDown(surface, { ...mouse, clientX: 25, clientY: 25 })
	fireEvent.pointerUp(surface, { ...mouse, clientX: 65, clientY: 60 })
	fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }), mouse)
	expect(readGesturePreview()).toBe('idle:')

	act(() => store.setFieldInputValue('drawing', [90]))
	fireEvent.keyDown(frame, { key: 'z', ctrlKey: true })
	expect(store.getSnapshot().inputValues.drawing).toEqual([90])
})

it.each(['field', 'form'])('does not edit, select, or delete when the %s is read-only', source => {
	const { store, frame, surface, onDraw, readGesturePreview } = renderDrawing(source === 'field', undefined, source === 'form')
	act(() => store.setFieldInputValue('drawing', [50]))
	fireEvent.pointerDown(surface, { ...mouse, clientX: 25, clientY: 25 })
	fireEvent.pointerUp(surface, { ...mouse, clientX: 65, clientY: 60 })
	fireEvent.keyDown(frame, { key: 'a', metaKey: true })
	fireEvent.keyDown(frame, { key: 'Delete' })
	fireEvent.paste(frame, { clipboardData: { getData: () => '90' } })

	expect(onDraw).not.toHaveBeenCalled()
	expect(readGesturePreview()).toBe('idle:')
	expect(store.getSnapshot().inputValues.drawing).toEqual([50])
})

it('copies selected objects and records cut and paste as separate undo steps', () => {
	const { store, frame, surface, readGesturePreview } = renderDrawing()
	act(() => store.setFieldInputValue('drawing', [90]))
	fireEvent.pointerDown(surface, { ...mouse, clientX: 25, clientY: 25 })
	fireEvent.pointerUp(surface, { ...mouse, clientX: 65, clientY: 60 })
	const setData = vi.fn()

	fireEvent.copy(frame, { clipboardData: { setData } })
	expect(setData).toHaveBeenLastCalledWith('text/plain', '50')
	expect(store.getSnapshot().inputValues.drawing).toEqual([90, 50])

	fireEvent.cut(frame, { clipboardData: { setData } })
	expect(setData).toHaveBeenCalledTimes(2)
	expect(store.getSnapshot().inputValues.drawing).toEqual([90])

	fireEvent.paste(frame, { clipboardData: { getData: () => 'unrecognized text' } })
	expect(store.getSnapshot().inputValues.drawing).toEqual([90])
	fireEvent.paste(frame, { clipboardData: { getData: () => '50' } })
	expect(store.getSnapshot().inputValues.drawing).toEqual([90, 50])
	expect(readGesturePreview()).toBe('idle:1')

	fireEvent.keyDown(frame, { key: 'z', ctrlKey: true })
	expect(store.getSnapshot().inputValues.drawing).toEqual([90])
	fireEvent.keyDown(frame, { key: 'z', ctrlKey: true })
	expect(store.getSnapshot().inputValues.drawing).toEqual([90, 50])
	expect(readGesturePreview()).toBe('idle:1')
})
