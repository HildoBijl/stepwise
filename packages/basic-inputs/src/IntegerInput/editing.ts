export type IntegerEditState = {
	text: string
	start: number
	end: number
}

export function isAllowedIntegerInputState(text: string, positive: boolean): boolean {
	return (positive ? /^\d*$/ : /^-?\d*$/).test(text)
}

export function isCaretBeforeMinus({ text, start, end }: IntegerEditState): boolean {
	return start === 0 && end === 0 && text.startsWith('-')
}

export function editInteger(state: IntegerEditState, key: string, positive: boolean): IntegerEditState {
	const { text, start, end } = state
	// Handle arrow keys.
	if (key === 'ArrowLeft' || key === 'ArrowRight') {
		const caret = key === 'ArrowLeft'
			? (start === end ? Math.max(0, start - 1) : start)
			: (start === end ? Math.min(text.length, end + 1) : end)
		return caret === start && caret === end ? state : { text, start: caret, end: caret }
	}

	// Add/remove a negative sign.
	if (key === '-') {
		if (positive) return state
		const negative = text.startsWith('-')
		const offset = negative ? -1 : 1
		return {
			text: negative ? text.slice(1) : `-${text}`,
			start: Math.max(0, start + offset),
			end: Math.max(0, end + offset),
		}
	}

	// Handle backspace.
	if (key === 'Backspace') {
		if (end === 0) return state
		const from = start === end ? Math.max(0, start - 1) : start
		const nextText = text.slice(0, from) + text.slice(end)
		if (!isAllowedIntegerInputState(nextText, positive)) return state
		return { text: nextText, start: from, end: from }
	}

	// Handle digits.
	if (/^\d$/.test(key)) {
		const insertionPoint = isCaretBeforeMinus(state) ? 1 : start
		const nextText = text.slice(0, insertionPoint) + key + text.slice(Math.max(insertionPoint, end))
		if (!isAllowedIntegerInputState(nextText, positive)) return state
		const caret = insertionPoint + key.length
		return { text: nextText, start: caret, end: caret }
	}

	return state
}
