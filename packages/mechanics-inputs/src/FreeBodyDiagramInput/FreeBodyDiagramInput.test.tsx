// @vitest-environment jsdom

import { createRef } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import type { DrawingHandle } from '@step-wise/drawing'
import { type Load, createForce } from '@step-wise/engineering-mechanics'
import { FormProvider, createFormStore } from '@step-wise/form'
import { type FreeBodyDiagramInputValue, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

import { FreeBodyDiagramInput } from './FreeBodyDiagramInput.tsx'

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

function renderField(positions: [number, number][]) {
	const store = createFormStore<{ loads: FreeBodyDiagramInputValue }, { loads: Load[] }>({
		interpretInputValue: freeBodyDiagramInputValueAdapter.interpret,
		onSubmit: () => {},
	})
	const ref = createRef<DrawingHandle>()
	render(<FormProvider store={store}>
		<FreeBodyDiagramInput ref={ref} fieldId="loads" view={{ type: 'identity', width: 400, height: 300 }} allowedPoints={[[100, 100]]} />
	</FormProvider>)
	const loads = positions.map(position => createForce({ position, angle: Math.PI / 2 }))
	act(() => store.setFieldInputValue('loads', freeBodyDiagramInputValueAdapter.toInputValue(loads)))
	return { store, loads, frame: screen.getByRole('group', { name: 'Free-body diagram' }), svg: ref.current!.svg!, surface: ref.current!.element! }
}

it('highlights only duplicate load instances and passes the validation details through Form', async () => {
	const { store, svg } = renderField([[100, 100], [100, 100], [200, 100]])
	await act(async () => { await store.validateField('loads') })

	expect(screen.getByText('Remove the duplicate loads.')).toBeTruthy()
	expect(store.getSnapshot().validationStates.loads).toMatchObject({ status: 'invalid', details: { loadIndices: [0, 1] } })
	const strokes = Array.from(svg.querySelectorAll('[data-load-index] path')).map(path => path.getAttribute('stroke'))
	expect(strokes[0]).toBe(strokes[1])
	expect(strokes[0]).not.toBe(strokes[2])
})

it('selects and reverses a load and restores the original with undo', () => {
	const { store, loads, frame, svg } = renderField([[100, 100]])
	const original = freeBodyDiagramInputValueAdapter.toInputValue(loads)
	fireEvent.pointerDown(svg.querySelector('[data-load-index] path')!, { button: 0, pointerId: 1, isPrimary: true })
	expect(document.activeElement).toBe(frame)
	fireEvent.keyDown(frame, { key: 'r' })
	expect(store.getSnapshot().inputValues.loads).not.toEqual(original)
	fireEvent.keyDown(frame, { key: 'z', ctrlKey: true })
	expect(store.getSnapshot().inputValues.loads).toEqual(original)
})

it('shows selection cues over a load and keeps the snap guides at its application point', () => {
	const { store, loads, surface, svg } = renderField([[100, 100]])
	vi.spyOn(surface, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 300))
	const shaft = svg.querySelector('[data-load-index] path')!
	const target = shaft.parentElement!
	const hasSnapMarker = () => svg.querySelector('rect[fill="none"]') !== null
	const mouse = { button: 0, pointerId: 1, pointerType: 'mouse', isPrimary: true }
	const alongShaft = { ...mouse, clientX: 100, clientY: 70 }
	const atAnchor = { ...mouse, clientX: 100, clientY: 100 }

	fireEvent.pointerMove(surface, { ...mouse, clientX: 100, clientY: 140 })
	expect(hasSnapMarker()).toBe(true)
	fireEvent.pointerMove(shaft, alongShaft)
	expect(hasSnapMarker()).toBe(false)
	expect(target.hasAttribute('data-hovered')).toBe(true)
	fireEvent.pointerDown(shaft, alongShaft)
	fireEvent.pointerMove(surface, { ...mouse, clientX: 180, clientY: 130 })
	fireEvent.pointerUp(surface, { ...mouse, clientX: 180, clientY: 130 })
	expect(store.getSnapshot().inputValues.loads).toEqual(freeBodyDiagramInputValueAdapter.toInputValue(loads))
	expect(target.hasAttribute('data-selected')).toBe(true)

	fireEvent.pointerMove(shaft, atAnchor)
	expect(hasSnapMarker()).toBe(true)
	expect(target.hasAttribute('data-hovered')).toBe(false)
	fireEvent.pointerDown(shaft, atAnchor)
	fireEvent.pointerUp(surface, { ...mouse, clientX: 190, clientY: 100 })
	expect(store.getSnapshot().inputValues.loads).toEqual({ type: 'FreeBodyDiagram', value: [expect.anything(), expect.anything()] })
})

it('restores validation on the same load after cutting and pasting a previously unsorted diagram', async () => {
	const { store, loads, frame, svg } = renderField([[200, 100], [100, 100]])
	const message = 'Attach every load to a marked point.'
	const getStrokes = () => Array.from(svg.querySelectorAll('[data-load-index] path')).map(path => path.getAttribute('stroke'))
	await act(async () => { await store.validateField('loads') })
	expect(screen.getByText(message)).toBeTruthy()
	const [warning, neutral] = getStrokes()
	expect(warning).not.toBe(neutral)

	fireEvent.pointerDown(svg.querySelector('[data-load-index="0"] path')!, { button: 0, pointerId: 1, isPrimary: true })
	const setData = vi.fn()
	fireEvent.cut(frame, { clipboardData: { setData } })
	expect(screen.queryByText(message)).toBeNull()
	fireEvent.paste(frame, { clipboardData: { getData: () => setData.mock.calls[0][1] } })

	expect(store.getSnapshot().inputValues.loads).toEqual(freeBodyDiagramInputValueAdapter.toInputValue([loads[1], loads[0]]))
	expect(screen.getByText(message)).toBeTruthy()
	expect(getStrokes()).toEqual([neutral, warning])
})
