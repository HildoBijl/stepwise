import { expect, it } from 'vitest'

import { copyUnitSelection, pasteUnit } from './clipboard.ts'
import { draftFromText, draftText, hydrateUnit, normalizeUnit } from './draft.ts'
import { caretAt, editUnit } from './editing.ts'

it('preserves the stored unit shape and canonicalizes recognized aliases', () => {
	const stored = { numerator: [{ text: 'kΩ' }], denominator: [{ text: 's', power: '2' }] }
	expect(normalizeUnit(hydrateUnit(stored))).toEqual(stored)
	expect(normalizeUnit(draftFromText('kOhm/s^2'))).toEqual(stored)
	expect(normalizeUnit(draftFromText('m^/'))).toEqual({ numerator: [{ text: 'm' }] })
})

it('builds a fraction with powers and moves a powered factor across the bar with minus', () => {
	const empty = { draft: draftFromText(''), selection: caretAt(0) }
	const state = ['k', 'g', '*', 'm', '/', 's', '^', '2'].reduce((current, key) => editUnit(current, key), empty)
	expect(draftText(state.draft)).toBe('kg*m/s^2')
	expect(editUnit(state, 'ArrowDown')).toBe(state)
	const transferred = editUnit(state, '-')
	expect(draftText(transferred.draft)).toBe('kg*m*s^2')
	expect(editUnit(transferred, 'ArrowUp')).toBe(transferred)
})

it('keeps a left-hand power intact when deleting a multiplication boundary', () => {
	const state = { draft: draftFromText('m^2*s/kg^3'), selection: caretAt(4) }
	const acrossProduct = editUnit(state, 'Backspace')
	expect(acrossProduct.draft).toBe(state.draft)
	expect(acrossProduct.selection).toEqual(caretAt(3))
})

it.each([
	['kg/m*s', 3, 'Backspace', 'kg*m*s', 2],
	['kg/m*s', 2, 'Delete', 'kg*m*s', 2],
	['m^2*s/kg^3', 6, 'Backspace', 'm^2*s*kg^3', 5],
	['/s^2', 1, 'Backspace', 's^2', 0],
	['m/', 1, 'Delete', 'm', 1],
	['', 0, '*', '*', 1],
	['m*s', 1, '*', 'm**s', 2],
	['m**', 3, '*', 'm***', 4],
	['m/', 2, '*', 'm/*', 3],
	['m*', 2, '^', 'm*^', 3],
	['m*', 2, '2', 'm*^2', 4],
	['m*^', 3, '2', 'm*^2', 4],
	['m*^2', 2, '^', 'm*^2', 3],
	['m*^2', 2, '1', 'm*^12', 4],
	['m*^2*s', 4, 'Backspace', 'm**s', 2],
	['m*^2*s', 3, 'Delete', 'm**s', 2],
	['m*^*s', 3, 'ArrowLeft', 'm**s', 2],
	['m*^*s', 3, 'ArrowRight', 'm**s', 3],
	['m*s', 2, 'Backspace', 'ms', 1],
	['m*s', 1, 'Delete', 'ms', 1],
	['m*s^2', 2, 'Backspace', 'ms^2', 1],
	['m^*s', 2, 'Delete', 'ms', 1],
	['m^2', 3, 'Backspace', 'm', 1],
	['m^2*s', 2, 'Delete', 'm*s', 1],
	['m^23*s', 4, 'Backspace', 'm^2*s', 3],
	['kgm', 2, '2', 'kg^2*m', 4],
	['kgm^3', 2, '2', 'kg^2*m^3', 4],
	['kgm^3', 2, '^', 'kg^*m^3', 3],
	['kg', 2, '^', 'kg^', 3],
	['kg^2', 2, '^', 'kg^2', 3],
	['s^12', 4, 'g', 's^12*g', 6],
	['s^12', 3, 'g', 's^1*g^2', 5],
	['s^12', 2, 'g', 'sg^12', 2],
])('edits %s at position %i with %s', (text, offset, key, expected, expectedOffset) => {
	const edited = editUnit({ draft: draftFromText(text), selection: caretAt(offset) }, key)
	expect(draftText(edited.draft)).toBe(expected)
	expect(edited.selection).toEqual(caretAt(expectedOffset))
})

it.each([
	['kg/m*s', 2, 3, 'kg*m*s'],
	['kg*m/s^2*g', 3, 8, 'kg*g'],
	['kg/s^123*m', 2, 6, 'kg*^23*m'],
])('joins the remaining factors after deleting a selection across %s', (text, anchor, focus, expected) => {
	const edited = editUnit({ draft: draftFromText(text), selection: { anchor, focus } }, 'Delete')
	expect(edited).toEqual({ draft: draftFromText(expected), selection: caretAt(2) })
})

it('clears the exponent position when deleting all selected digits', () => {
	const state = { draft: draftFromText('m^23*s'), selection: { anchor: 4, focus: 2 } }
	const edited = editUnit(state, 'Delete')
	expect(draftText(edited.draft)).toBe('m*s')
	expect(edited.selection).toEqual(caretAt(1))
	expect(editUnit(edited, 'ArrowRight').selection).toEqual(caretAt(2))
})

it('leaves the empty factor ready for text after removing its selected exponent', () => {
	const state = { draft: draftFromText('m*^23*s'), selection: { anchor: 5, focus: 3 } }
	const edited = editUnit(state, 'Backspace')
	expect(edited).toEqual({ draft: draftFromText('m**s'), selection: caretAt(2) })
	expect(draftText(editUnit(edited, 'g').draft)).toBe('m*g*s')
})

it.each([
	['mu', 'μ'],
	['MU', 'μ'],
	['mum', 'μm'],
	['kOhm', 'kΩ'],
	['kOHM', 'kΩ'],
	['degC', '°C'],
	['deg', '°'],
	['DEGc', '°C'],
])('replaces the typed alias %s and follows the changed symbol', (alias, symbol) => {
	const empty = { draft: draftFromText(''), selection: caretAt(0) }
	const edited = [...alias].reduce((state, key) => editUnit(state, key), empty)
	expect(edited).toEqual({ draft: draftFromText(symbol), selection: caretAt(symbol.length) })
})

it('keeps the caret between the prefix and unit when replacing a prefix alias in place', () => {
	const state = { draft: draftFromText('mm^2*s'), selection: caretAt(1) }
	expect(editUnit(state, 'u')).toEqual({ draft: draftFromText('μm^2*s'), selection: caretAt(1) })
})

it('replaces aliases throughout a pasted unit and leaves the caret at the end', () => {
	const empty = { draft: draftFromText(''), selection: caretAt(0) }
	expect(pasteUnit(empty, 'mum * kg')).toEqual({ draft: draftFromText('μm*kg'), selection: caretAt(5) })
	expect(pasteUnit(empty, 'mum * kOhm / degC^2')).toEqual({ draft: draftFromText('μm*kΩ/°C^2'), selection: caretAt(10) })
	const selectedAlias = { draft: draftFromText('mum'), selection: { anchor: 0, focus: 3 } }
	expect(pasteUnit(selectedAlias, 'mum')).toEqual({ draft: draftFromText('μm'), selection: caretAt(2) })
})

it('round-trips whole-unit clipboard text and constrains partial pastes to the local factor', () => {
	const state = { draft: draftFromText('kg*m/s^2'), selection: { anchor: 0, focus: 8 } }
	expect(copyUnitSelection(state)).toBe('kg * m / s^2')
	expect(draftText(pasteUnit(state, '1 / s²')!.draft)).toBe('/s^2')
	expect(pasteUnit(state, 'm / s / kg')).toBeUndefined()
	const partial = { ...state, selection: { anchor: 0, focus: 2 } }
	expect(draftText(pasteUnit(partial, 'g')!.draft)).toBe('g*m/s^2')
	expect(pasteUnit(partial, 'm/s')).toBeUndefined()
})

it.each(['m*^2', '^2/s', 'q/s', 'm^0', 'm^1'])('copies and restores the editable unit %s', text => {
	const state = { draft: draftFromText(text), selection: { anchor: 0, focus: text.length } }
	const empty = { draft: draftFromText(''), selection: caretAt(0) }
	const pasted = pasteUnit(empty, copyUnitSelection(state))
	expect(pasted?.draft).toEqual(state.draft)
	expect(pasted?.selection).toEqual(caretAt(text.length))
})

it('can restore selected exponent digits without a base', () => {
	const state = { draft: draftFromText('m^12'), selection: { anchor: 2, focus: 3 } }
	const empty = { draft: draftFromText(''), selection: caretAt(0) }
	expect(pasteUnit(empty, copyUnitSelection(state))?.draft).toEqual(draftFromText('^1'))
})

it('omits an empty exponent earlier in a pasted draft', () => {
	const empty = { draft: draftFromText(''), selection: caretAt(0) }
	expect(pasteUnit(empty, 'm * ^ * s')).toEqual({ draft: draftFromText('m**s'), selection: caretAt(4) })
})

it('omits unfinished separators and powers when copying a whole unit', () => {
	expect(copyUnitSelection({ draft: draftFromText('m^/'), selection: { anchor: 0, focus: 3 } })).toBe('m')
	expect(copyUnitSelection({ draft: draftFromText('kg*'), selection: { anchor: 0, focus: 3 } })).toBe('kg')
})
