import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

/*
 * Fundamental types.
 */

// Types of actions within the history.
export type InputHistoryEditKind = 'typing' | 'deleting' | 'atomic'

// A single history event.
export type InputHistoryEdit<Snapshot> = {
	readonly before: Snapshot
	readonly after: Snapshot
	readonly kind: InputHistoryEditKind
}

/*
 * Input/output of useInputHistory.
 */

// The options provided to the input history manager.
export type InputHistoryOptions<Snapshot> = {
	restore: (snapshot: Snapshot) => void
	areSnapshotsEqual: (first: Snapshot, second: Snapshot) => boolean
}

// The output of the input history manager.
export type InputHistory<Snapshot> = {
	canUndo: boolean
	canRedo: boolean
	recordEdit: (edit: InputHistoryEdit<Snapshot>) => void
	breakGroup: () => void
	undo: () => boolean
	redo: () => boolean
	reset: () => void
	handleKeyDown: (event: KeyboardEvent | ReactKeyboardEvent) => boolean
	handleBeforeInput: (event: InputEvent) => boolean
}
