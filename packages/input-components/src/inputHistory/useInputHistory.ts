import { useRef, useState } from 'react'

import type { InputHistory, InputHistoryEdit, InputHistoryOptions } from './types.ts'

// The history type tracked within useInputHistory.
type History<Snapshot> = {
	past: InputHistoryEdit<Snapshot>[]
	future: InputHistoryEdit<Snapshot>[]
	groupOpen: boolean
}

// Provide a manager for adjusting input history.
export function useInputHistory<Snapshot>({ restore, areSnapshotsEqual }: InputHistoryOptions<Snapshot>): InputHistory<Snapshot> {
	const history = useRef<History<Snapshot>>({ past: [], future: [], groupOpen: false }).current

	// Track the availability of history actions.
	const [availability, setAvailability] = useState({ canUndo: false, canRedo: false })
	const syncAvailability = () => {
		const canUndo = history.past.length > 0
		const canRedo = history.future.length > 0
		setAvailability(previous => previous.canUndo === canUndo && previous.canRedo === canRedo ? previous : { canUndo, canRedo })
	}

	// Record a single edit into the history.
	const recordEdit = (edit: InputHistoryEdit<Snapshot>) => {
		if (areSnapshotsEqual(edit.before, edit.after)) return
		const previous = history.past.at(-1)
		if (history.groupOpen && previous?.kind === edit.kind && areSnapshotsEqual(previous.after, edit.before)) {
			history.past[history.past.length - 1] = { ...previous, after: edit.after }
		} else {
			history.past.push(edit)
		}
		history.groupOpen = edit.kind !== 'atomic'
		history.future.length = 0
		syncAvailability()
	}

	// Break the edit group, for instance on a caret move.
	const breakGroup = () => { history.groupOpen = false }

	// Undo the last edit group.
	const undo = (): boolean => {
		const edit = history.past.pop()
		if (!edit) return false
		history.future.push(edit)
		breakGroup()
		syncAvailability()
		restore(edit.before)
		return true
	}

	// Redo the last edit group.
	const redo = (): boolean => {
		const edit = history.future.pop()
		if (!edit) return false
		history.past.push(edit)
		breakGroup()
		syncAvailability()
		restore(edit.after)
		return true
	}

	// Reset the full input history, for instance upon an external overwrite of the input value.
	const reset = () => {
		history.past.length = 0
		history.future.length = 0
		breakGroup()
		syncAvailability()
	}

	// A key-down handler that listens for key presses.
	const handleKeyDown: InputHistory<Snapshot>['handleKeyDown'] = event => {
		// On events that are not relevant for us, end early.
		const nativeEvent = 'nativeEvent' in event ? event.nativeEvent : event
		if (event.defaultPrevented || nativeEvent.isComposing || event.altKey || (!event.ctrlKey && !event.metaKey)) return false

		// On undo, apply it.
		const key = event.key.toLowerCase()
		if (key === 'z' && !event.shiftKey) {
			event.preventDefault()
			undo()
			return true
		}

		// On redo, apply it.
		const redoWithZ = key === 'z' && event.shiftKey
		const redoWithY = key === 'y' && event.ctrlKey && !event.metaKey && !event.shiftKey
		if (redoWithZ || redoWithY) {
			event.preventDefault()
			redo()
			return true
		}

		// No relevant key press. Ignore.
		return false
	}

	// A before-input handler that listens to historyUndo and historyRedo from the browser.
	const handleBeforeInput: InputHistory<Snapshot>['handleBeforeInput'] = event => {
		if (event.defaultPrevented || event.isComposing) return false
		if (event.inputType !== 'historyUndo' && event.inputType !== 'historyRedo') return false
		event.preventDefault()
		if (event.inputType === 'historyUndo') undo()
		else redo()
		return true
	}

	// Set up the history manager.
	return { ...availability, recordEdit, breakGroup, undo, redo, reset, handleKeyDown, handleBeforeInput }
}
