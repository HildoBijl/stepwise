export type IntegerSelection = {
	anchor: number
	focus: number
}

export type IntegerEditState = {
	text: string
	selection: IntegerSelection
}

const caretAt = (offset: number): IntegerSelection => ({ anchor: offset, focus: offset })

export function isAllowedIntegerInputState(text: string, positive: boolean): boolean {
	return (positive ? /^\d*$/ : /^-?\d*$/).test(text)
}

export function isCaretBeforeMinus({ text, selection: { anchor, focus } }: IntegerEditState): boolean {
	return anchor === 0 && focus === 0 && text.startsWith('-')
}

export function editInteger(state: IntegerEditState, key: string, positive: boolean): IntegerEditState {
	const { text, selection: { anchor, focus } } = state
	const start = Math.min(anchor, focus)
	const end = Math.max(anchor, focus)

	// Handle arrow keys.
	if (key === 'ArrowLeft' || key === 'ArrowRight') {
		const caret = key === 'ArrowLeft'
			? (start === end ? Math.max(0, start - 1) : start)
			: (start === end ? Math.min(text.length, end + 1) : end)
		return caret === anchor && caret === focus ? state : { text, selection: caretAt(caret) }
	}

	// Add/remove a negative sign.
	if (key === '-') {
		if (positive) return state
		const negative = text.startsWith('-')
		const offset = negative ? -1 : 1
		return {
			text: negative ? text.slice(1) : `-${text}`,
			selection: { anchor: Math.max(0, anchor + offset), focus: Math.max(0, focus + offset) },
		}
	}

	// Handle backspace.
	if (key === 'Backspace') {
		if (end === 0) return state
		const from = start === end ? Math.max(0, start - 1) : start
		const nextText = text.slice(0, from) + text.slice(end)
		if (!isAllowedIntegerInputState(nextText, positive)) return state
		return { text: nextText, selection: caretAt(from) }
	}

	// Handle digits.
	if (/^\d$/.test(key)) {
		const insertionPoint = isCaretBeforeMinus(state) ? 1 : start
		const nextText = text.slice(0, insertionPoint) + key + text.slice(Math.max(insertionPoint, end))
		if (!isAllowedIntegerInputState(nextText, positive)) return state
		return { text: nextText, selection: caretAt(insertionPoint + key.length) }
	}

	return state
}
