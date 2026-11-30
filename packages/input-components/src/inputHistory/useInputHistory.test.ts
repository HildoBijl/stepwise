// @vitest-environment jsdom

import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { type InputHistoryEditKind, useInputHistory } from './index.ts'

// A single bar marks the caret. Two bars mark the edges of a selection.
function snapshot(marked: string) {
	const [prefix, selected, suffix] = marked.split('|')
	return { draft: marked.replaceAll('|', ''), anchor: prefix.length, focus: prefix.length + (suffix === undefined ? 0 : selected.length) }
}

function setup() {
	const restore = vi.fn<(state: ReturnType<typeof snapshot>) => void>()
	const { result } = renderHook(() => useInputHistory({
		restore,
		areSnapshotsEqual: (first, second) => first.draft === second.draft && first.anchor === second.anchor && first.focus === second.focus,
	}))
	const record = (before: string, after: string, kind: InputHistoryEditKind = 'typing') => {
		result.current.recordEdit({ before: snapshot(before), after: snapshot(after), kind })
	}
	return { result, record, restore }
}

afterEach(cleanup)

it('groups consecutive typing and deletion separately and restores each checkpoint in both directions', () => {
	const { result, record, restore } = setup()
	act(() => {
		record('|', '1|')
		record('1|', '12|')
		record('12|', '123|')
		record('123|', '12|', 'deleting')
		record('12|', '124|')
		record('124|', '1245|')
	})
	expect(result.current).toMatchObject({ canUndo: true, canRedo: false })
	act(() => {
		for (let step = 0; step < 3; step++) expect(result.current.undo()).toBe(true)
		expect(result.current.undo()).toBe(false)
	})
	expect(restore.mock.calls.flat()).toEqual(['12|', '123|', '|'].map(snapshot))
	expect(result.current).toMatchObject({ canUndo: false, canRedo: true })
	restore.mockClear()

	act(() => {
		for (let step = 0; step < 3; step++) expect(result.current.redo()).toBe(true)
		expect(result.current.redo()).toBe(false)
	})
	expect(restore.mock.calls.flat()).toEqual(['123|', '12|', '1245|'].map(snapshot))
	expect(result.current).toMatchObject({ canUndo: true, canRedo: false })
})

it.each([
	{ kind: 'deleting', checkpoints: ['123|78', '12|78', '1|78'] },
	{ kind: 'typing', checkpoints: ['1239|78', '12399|78', '123999|78'] },
] as const)('keeps a selection replacement separate from subsequent $kind edits', ({ kind, checkpoints: [first, middle, last] }) => {
	const { result, record, restore } = setup()
	act(() => {
		record('123|456|78', first, 'atomic')
		record(first, middle, kind)
		record(middle, last, kind)
		result.current.undo()
		result.current.undo()
		result.current.redo()
		result.current.redo()
	})
	expect(restore.mock.calls.flat()).toEqual([first, '123|456|78', first, last].map(snapshot))
})

it('starts a new group when the caret changes or a group is explicitly closed', () => {
	const { result, record, restore } = setup()
	act(() => {
		record('|', '1|')
		record('|1', '2|1')
		result.current.breakGroup()
		record('2|1', '23|1')
		result.current.undo()
		result.current.undo()
		result.current.undo()
	})
	expect(restore.mock.calls.flat()).toEqual(['2|1', '|1', '|'].map(snapshot))
})

it('groups forward and backward removals and keeps redo until a new edit or reset', () => {
	const { result, record, restore } = setup()
	act(() => {
		record('12|34', '1|34', 'deleting')
		record('1|34', '1|4', 'deleting')
		result.current.undo()
		result.current.breakGroup()
		record('12|34', '12|34')
	})
	expect(restore).toHaveBeenCalledExactlyOnceWith(snapshot('12|34'))
	expect(result.current.canRedo).toBe(true)
	act(() => record('12|34', '129|34'))
	expect(result.current.canRedo).toBe(false)
	act(() => {
		result.current.undo()
		result.current.reset()
	})
	expect(result.current).toMatchObject({ canUndo: false, canRedo: false })
})

it.each([
	{ undo: { key: 'z', ctrlKey: true }, redo: { key: 'Z', ctrlKey: true, shiftKey: true } },
	{ undo: { key: 'z', metaKey: true }, redo: { key: 'z', metaKey: true, shiftKey: true } },
	{ undo: { key: 'z', ctrlKey: true }, redo: { key: 'y', ctrlKey: true } },
])('handles the supported undo and redo shortcuts (%j)', ({ undo, redo }) => {
	const { result, record, restore } = setup()
	act(() => {
		record('|', '1|')
		for (const shortcut of [undo, redo]) {
			const event = new KeyboardEvent('keydown', { ...shortcut, cancelable: true })
			expect(result.current.handleKeyDown(event)).toBe(true)
			expect(event.defaultPrevented).toBe(true)
		}
	})
	expect(restore.mock.calls.flat()).toEqual(['|', '1|'].map(snapshot))
})

it('handles browser history commands and leaves ordinary input and composing shortcuts alone', () => {
	const { result, record, restore } = setup()
	act(() => {
		record('|', '1|')
		for (const inputType of ['historyUndo', 'historyRedo']) {
			const event = new InputEvent('beforeinput', { inputType, cancelable: true })
			expect(result.current.handleBeforeInput(event)).toBe(true)
			expect(event.defaultPrevented).toBe(true)
		}
	})
	expect(restore.mock.calls.flat()).toEqual(['|', '1|'].map(snapshot))
	const ordinaryInput = new InputEvent('beforeinput', { inputType: 'insertText', cancelable: true })
	const composition = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, isComposing: true, cancelable: true })
	expect(result.current.handleBeforeInput(ordinaryInput)).toBe(false)
	expect(result.current.handleKeyDown(composition)).toBe(false)
	expect(ordinaryInput.defaultPrevented).toBe(false)
	expect(composition.defaultPrevented).toBe(false)
})
