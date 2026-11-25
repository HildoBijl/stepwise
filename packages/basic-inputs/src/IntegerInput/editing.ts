type IntegerEdit = {
	text: string
	start: number
	end: number
}

export function isAllowedIntegerInputState(text: string, positive: boolean): boolean {
	return (positive ? /^\d*$/ : /^-?\d*$/).test(text)
}

export function editInteger(text: string, start: number, end: number, key: string, positive: boolean): IntegerEdit | undefined {
	// Handle arrow keys.
	if (key === 'ArrowLeft' || key === 'ArrowRight') {
		const caret = key === 'ArrowLeft'
			? (start === end ? Math.max(0, start - 1) : start)
			: (start === end ? Math.min(text.length, end + 1) : end)
		return { text, start: caret, end: caret }
	}

	// Add/remove a negative sign.
	if (key === '-') {
		if (positive) return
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
		const from = start === end ? Math.max(0, start - 1) : start
		const nextText = text.slice(0, from) + text.slice(end)
		if (!isAllowedIntegerInputState(nextText, positive)) return
		return { text: nextText, start: from, end: from }
	}

	// Handle digits.
	if (/^\d$/.test(key)) {
		const nextText = text.slice(0, start) + key + text.slice(end)
	if (!isAllowedIntegerInputState(nextText, positive)) return
		const caret = start + key.length
		return { text: nextText, start: caret, end: caret }
	}
}
