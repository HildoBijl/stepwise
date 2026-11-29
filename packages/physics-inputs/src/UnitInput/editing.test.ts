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

it('keeps populated factors and their powers intact at structural deletion boundaries', () => {
	const state = { draft: draftFromText('m^2*s/kg^3'), selection: caretAt(4) }
	const acrossProduct = editUnit(state, 'Backspace')
	expect(acrossProduct.draft).toBe(state.draft)
	expect(acrossProduct.selection).toEqual(caretAt(3))
	const acrossFraction = editUnit({ ...state, selection: caretAt(6) }, 'Backspace')
	expect(acrossFraction.draft).toBe(state.draft)
	expect(acrossFraction.selection).toEqual(caretAt(5))
})

it('round-trips whole-unit clipboard text and constrains partial pastes to the local factor', () => {
	const state = { draft: draftFromText('kg*m/s^2'), selection: { anchor: 0, focus: 8 } }
	expect(copyUnitSelection(state)).toBe('kg * m / s^2')
	expect(draftText(pasteUnit(state, '1 / s²')!.draft)).toBe('/s^2')
	expect(pasteUnit(state, 'unknown / s')).toBeUndefined()
	const partial = { ...state, selection: { anchor: 0, focus: 2 } }
	expect(draftText(pasteUnit(partial, 'g')!.draft)).toBe('g*m/s^2')
	expect(pasteUnit(partial, 'm/s')).toBeUndefined()
})

it('omits unfinished separators and powers when copying a whole unit', () => {
	expect(copyUnitSelection({ draft: draftFromText('m^/'), selection: { anchor: 0, focus: 3 } })).toBe('m')
	expect(copyUnitSelection({ draft: draftFromText('kg*'), selection: { anchor: 0, focus: 3 } })).toBe('kg')
})
