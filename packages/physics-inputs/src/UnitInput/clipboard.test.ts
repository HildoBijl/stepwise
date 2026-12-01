import { expect, it } from 'vitest'

import { copyUnitSelection, pasteUnit } from './clipboard.ts'
import { caretAt } from './editing.ts'

it('replaces aliases throughout a pasted unit and leaves the caret at the end', () => {
	const empty = { draft: '', selection: caretAt(0) }
	expect(pasteUnit(empty, 'mum * kg')).toEqual({ draft: 'μm*kg', selection: caretAt(5) })
	expect(pasteUnit(empty, 'mum * kOhm / degC^2')).toEqual({ draft: 'μm*kΩ/°C^2', selection: caretAt(10) })
	const selectedAlias = { draft: 'mum', selection: { anchor: 0, focus: 3 } }
	expect(pasteUnit(selectedAlias, 'mum')).toEqual({ draft: 'μm', selection: caretAt(2) })
})

it('round-trips whole-unit clipboard text and rejects a second fraction bar', () => {
	const state = { draft: 'kg*m/s^2', selection: { anchor: 0, focus: 8 } }
	expect(copyUnitSelection(state)).toBe('kg * m / s^2')
	expect(pasteUnit(state, '1 / s²')?.draft).toBe('/s^2')
	expect(pasteUnit(state, 'm / s / kg')).toBeUndefined()
	const partial = { ...state, selection: { anchor: 0, focus: 2 } }
	expect(pasteUnit(partial, 'g')?.draft).toBe('g*m/s^2')
	expect(pasteUnit(partial, 'm/s')).toBeUndefined()
	expect(pasteUnit({ ...state, selection: caretAt(6) }, 'm/s')).toBeUndefined()
})

it.each([
	['k|', 'm * s ', 'km*s|'],
	['k|*g', 'm/s', 'km/s|*g'],
	['|m', 'N/s^2', 'N/s^2|*m'],
	['|m', 'N/s', 'N/s|m'],
	['kg/d|', 'm*s', 'kg/dm*s|'],
	['k|*g', 'Ohm * muN', 'kΩ*μN|*g'],
	['s^2|', 'm', 's^2*m|'],
	['s^2|', '*m', 's^2*m|'],
	['s^2|', '**m', 's^2**m|'],
	['s^2|', '1m', 's^21*m|'],
	['s^2|', '1/m', 's^21/m|'],
	['s^1|2', 'm', 's^1*m|^2'],
	['s^2|*g', '1m', 's^21*m|*g'],
])('pastes %j at the caret from %j to %j', (current, clipboard, expected) => {
	const state = { draft: current.replace('|', ''), selection: caretAt(current.indexOf('|')) }
	expect(pasteUnit(state, clipboard)).toEqual({ draft: expected.replace('|', ''), selection: caretAt(expected.indexOf('|')) })
})

it.each(['m*^2', '^2/s', 'q/s', 'm^0', 'm^1', '*m', 'm**s', 'm*', 'm/'])('copies and restores the editable unit %s', text => {
	const state = { draft: text, selection: { anchor: 0, focus: text.length } }
	const empty = { draft: '', selection: caretAt(0) }
	const pasted = pasteUnit(empty, copyUnitSelection(state))
	expect(pasted?.draft).toEqual(state.draft)
	expect(pasted?.selection).toEqual(caretAt(text.length))
})

it('can restore selected exponent digits without a base', () => {
	const state = { draft: 'm^12', selection: { anchor: 2, focus: 3 } }
	const empty = { draft: '', selection: caretAt(0) }
	expect(pasteUnit(empty, copyUnitSelection(state))?.draft).toEqual('^1')
})

it('copies a selection containing only the implicit numerator', () => {
	expect(copyUnitSelection({ draft: '/s', selection: { anchor: 0, focus: -1 } })).toBe('1')
})

it('omits an empty exponent earlier in a pasted draft', () => {
	const empty = { draft: '', selection: caretAt(0) }
	expect(pasteUnit(empty, 'm * ^ * s')).toEqual({ draft: 'm**s', selection: caretAt(4) })
})

it('omits an empty exponent and keeps its trailing separator when copying a whole unit', () => {
	expect(copyUnitSelection({ draft: 'm^/', selection: { anchor: 0, focus: 3 } })).toBe('m /')
})
