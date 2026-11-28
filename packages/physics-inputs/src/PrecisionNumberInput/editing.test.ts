import { expect, it } from 'vitest'

import { caretAt, editPrecisionNumber, pastePrecisionNumber } from './editing.ts'

it('preserves the state on a no-op and the draft when moving only the caret', () => {
	const state = { draft: { number: '12', power: '' }, selection: caretAt('number', 0) }
	const options = { positive: false, allowPower: true }

	expect(editPrecisionNumber(state, 'Backspace', options)).toBe(state)
	const moved = editPrecisionNumber(state, 'ArrowRight', options)
	expect(moved.draft).toBe(state.draft)
	expect(moved.selection).toEqual(caretAt('number', 1))
	expect(pastePrecisionNumber(moved, '5e3', options)).toBeUndefined()
})
