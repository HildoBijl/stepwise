import { expect, it } from 'vitest'

import { caretAt, editPrecisionNumber, pastePrecisionNumber } from './editing.ts'

it('preserves the state on a no-op and the draft when moving only the caret', () => {
	const state = { draft: { number: '12', power: '' }, selection: caretAt('number', 0) }
	const options = { positive: false, allowPower: true }

	expect(editPrecisionNumber(state, 'Backspace', options)).toBe(state)
	const moved = editPrecisionNumber(state, 'ArrowRight', options)
	expect(moved.draft).toBe(state.draft)
	expect(moved.selection).toEqual(caretAt('number', 1))
})

it('joins the surviving digits when deleting the separator of a negative exponent', () => {
	const state = {
		draft: { number: '12', power: '-34' },
		selection: { anchor: { part: 'number', offset: 2 }, focus: { part: 'power', offset: 0 } },
	} as const
	expect(editPrecisionNumber(state, 'Delete', { positive: false, allowPower: true })).toEqual({
		draft: { number: '1234', power: '' },
		selection: caretAt('number', 2),
	})
})

it('keeps the exponent sign when it becomes the whole number and negatives are allowed', () => {
	const state = { draft: { number: '', power: '-1' }, selection: caretAt('power', 0) }
	expect(editPrecisionNumber(state, 'Backspace', { positive: false, allowPower: true })).toEqual({
		draft: { number: '-1', power: '' },
		selection: caretAt('number', 0),
	})
	expect(editPrecisionNumber(state, 'Backspace', { positive: true, allowPower: true }).draft.number).toBe('1')
})

it.each(['e', '*', 'TenPower'])('creates an exponent at the caret with %s and drops the decimal from the moved digits', key => {
	const state = { draft: { number: '123.4', power: '' }, selection: caretAt('number', 2) }
	const options = { positive: false, allowPower: true }
	const split = editPrecisionNumber(state, key, options)
	expect(split).toEqual({ draft: { number: '12', power: '34' }, selection: caretAt('power', 0) })
	expect(editPrecisionNumber(split, key, options)).toEqual({ draft: split.draft, selection: caretAt('power', 2) })
})

it('joins the digits when deleting the separator from the number side', () => {
	const state = { draft: { number: '123', power: '45' }, selection: caretAt('number', 3) }
	expect(editPrecisionNumber(state, 'Delete', { positive: false, allowPower: true })).toEqual({
		draft: { number: '12345', power: '' },
		selection: caretAt('number', 3),
	})
})

it.each([
	['-1', 0, '', '-1'],
	['-1.5', 0, '', '-15'],
	['-1.5', 1, '-', '15'],
])('splits %s at offset %i and moves a minus sign only when it follows the caret', (value, offset, number, power) => {
	const state = { draft: { number: value, power: '' }, selection: caretAt('number', offset) }
	expect(editPrecisionNumber(state, 'e', { positive: false, allowPower: true })).toEqual({
		draft: { number, power },
		selection: caretAt('power', 0),
	})
})

it('pastes the separator at the caret and moves the remaining digits into the exponent', () => {
	const state = { draft: { number: '14', power: '' }, selection: caretAt('number', 1) }
	const options = { positive: false, allowPower: true }
	expect(pastePrecisionNumber(state, '2 * 10^3', options)).toEqual({
		draft: { number: '12', power: '34' },
		selection: caretAt('power', 1),
	})
	expect(pastePrecisionNumber(state, '* 10^', options)).toEqual({
		draft: { number: '1', power: '4' },
		selection: caretAt('power', 0),
	})
	expect(pastePrecisionNumber({ ...state, draft: { ...state.draft, power: '5' } }, '2 * 10^3', options)).toBeUndefined()
})

it('rejects paste before a minus sign and allows replacing a selected sign', () => {
	const options = { positive: false, allowPower: true }
	const negativeNumber = { draft: { number: '-45', power: '' }, selection: caretAt('number', 0) }
	const negativePower = { draft: { number: '45', power: '-6' }, selection: caretAt('power', 0) }

	expect(pastePrecisionNumber(negativeNumber, '2', options)).toBeUndefined()
	expect(pastePrecisionNumber(negativeNumber, '2 * 10^3', options)).toBeUndefined()
	expect(pastePrecisionNumber(negativePower, '2', options)).toBeUndefined()
	expect(pastePrecisionNumber({
		...negativeNumber,
		selection: { anchor: { part: 'number', offset: 0 }, focus: { part: 'number', offset: 1 } },
	}, '2', options)?.draft.number).toBe('245')
})
