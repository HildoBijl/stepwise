import { useEffectEvent, useLayoutEffect, useRef } from 'react'

import { type InputHistoryEditKind, useInputHistory } from '@step-wise/input-components'

type Snapshot<Draft, Selection> = { draft: Draft, selection: Selection }

export function usePhysicsEditorHistory<Draft, Selection>(
	draft: Draft,
	setDraft: (draft: Draft) => void,
	applySelection: (selection: Selection, afterRender: boolean) => void,
	sameSelection: (first: Selection, second: Selection) => boolean,
) {
	const expectedDraft = useRef(draft)

	// Write a new draft to the history.
	const writeDraft = (next: Draft) => {
		expectedDraft.current = next
		setDraft(next)
	}

	// Apply the same draft and selection for fresh edits and history restores.
	const applySnapshot = (next: Snapshot<Draft, Selection>) => {
		const draftChanged = !Object.is(draft, next.draft)
		applySelection(next.selection, draftChanged)
		if (draftChanged) writeDraft(next.draft)
	}

	// Connect to the input history hook.
	const history = useInputHistory({ restore: applySnapshot, areSnapshotsEqual: (first, second) => Object.is(first.draft, second.draft) && sameSelection(first.selection, second.selection) })
	const reset = useEffectEvent(history.reset)

	// When the form overwrites the draft, reset the history.
	useLayoutEffect(() => {
		if (Object.is(draft, expectedDraft.current)) return
		expectedDraft.current = draft
		reset()
	}, [draft])

	// Record an edit into the history, with associated type.
	const recordEdit = (before: Snapshot<Draft, Selection>, after: Snapshot<Draft, Selection>, kind?: InputHistoryEditKind) => {
		if (kind) history.recordEdit({ before, after, kind })
		else if (!Object.is(before.draft, after.draft) || !sameSelection(before.selection, after.selection)) history.breakGroup()
	}

	// Return the history interface with the defined methods.
	return { applySnapshot, writeDraft, recordEdit, breakGroup: history.breakGroup, handleKeyDown: history.handleKeyDown, handleBeforeInput: history.handleBeforeInput }
}

export function getEditorKeyEditKind(key: string, hasSelection: boolean, structureChanged: boolean): InputHistoryEditKind | undefined {
	if (key.startsWith('Arrow') || key === 'Home' || key === 'End') return undefined
	if (hasSelection || structureChanged || key === '-') return 'atomic'
	return key === 'Backspace' || key === 'Delete' ? 'deleting' : 'typing'
}

export function getUnitKeyEditKind(key: string, hasSelection: boolean, before: string, after: string, powerChanged = false): InputHistoryEditKind | undefined {
	const hadFraction = before.includes('/')
	const hasFraction = after.includes('/')
	if (key === 'ArrowDown' && !hadFraction && hasFraction) return 'atomic'
	return getEditorKeyEditKind(key, hasSelection, powerChanged || hadFraction !== hasFraction)
}
