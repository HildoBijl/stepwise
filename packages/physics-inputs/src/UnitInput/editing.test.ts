import { expect, it } from 'vitest'

import { caretAt, editUnit, updateUnitSelection } from './editing.ts'

it('builds a fraction with powers and moves a powered factor across the bar with minus', () => {
	const empty = { draft: '', selection: caretAt(0) }
	const state = ['k', 'g', '*', 'm', '/', 's', '^', '2'].reduce((current, key) => editUnit(current, key), empty)
	expect(state.draft).toBe('kg*m/s^2')
	expect(editUnit(state, 'ArrowDown')).toBe(state)
	const transferred = editUnit(state, '-')
	expect(transferred.draft).toBe('kg*m*s^2')
	expect(editUnit(transferred, 'ArrowUp')).toBe(transferred)
})

it.each(['ArrowLeft', 'ArrowUp'])('clears the empty denominator on %s', key => {
	const numerator = { draft: 'm', selection: caretAt(1) }
	const fraction = editUnit(numerator, '/')
	expect(fraction).toEqual({ draft: 'm/', selection: caretAt(2) })
	expect(editUnit(fraction, key)).toEqual(numerator)
	expect(editUnit(fraction, key, { extend: true })).toEqual({ draft: 'm/', selection: { anchor: 2, focus: 1 } })
})

it('clears the empty denominator when the selection moves to the numerator', () => {
	expect(updateUnitSelection({ draft: 'm/^', selection: caretAt(3) }, caretAt(1))).toEqual({ draft: 'm', selection: caretAt(1) })
	expect(updateUnitSelection({ draft: '/', selection: caretAt(1) }, { anchor: -1, focus: 0 })).toEqual({ draft: '', selection: caretAt(0) })
	expect(updateUnitSelection({ draft: 'm/*', selection: caretAt(3) }, caretAt(1))).toEqual({ draft: 'm/*', selection: caretAt(1) })
})

it('keeps a left-hand power intact when deleting a multiplication boundary', () => {
	const state = { draft: 'm^2*s/kg^3', selection: caretAt(4) }
	const acrossProduct = editUnit(state, 'Backspace')
	expect(acrossProduct.draft).toBe(state.draft)
	expect(acrossProduct.selection).toEqual(caretAt(3))
})

it.each([
	['Home', 9, 5, 0],
	['End', 2, 4, 10],
])('uses %s to reach the current row edge before crossing the fraction', (key, start, edge, end) => {
	const state = { draft: 'kg*m/s^2*g', selection: caretAt(start) }
	const atEdge = editUnit(state, key)
	expect(atEdge.selection).toEqual(caretAt(edge))
	expect(editUnit(atEdge, key).selection).toEqual(caretAt(end))
	expect(editUnit(editUnit(atEdge, key), key).selection).toEqual(caretAt(end))
})

it('extends to the numerator end before extending into the denominator with Shift+End', () => {
	const state = { draft: 'kg*m/s^2', selection: caretAt(2) }
	const numerator = editUnit(state, 'End', { extend: true })
	expect(numerator.selection).toEqual({ anchor: 2, focus: 4 })
	expect(editUnit(numerator, 'End', { extend: true }).selection).toEqual({ anchor: 2, focus: 8 })
})

it.each([
	['kg/m*s', 3, 'Backspace', 'kgm*s', 2],
	['kg/m', 2, 'Delete', 'kgm', 2],
	['m^2/s', 4, 'Backspace', 'm^2*s', 4],
	['ms', 1, '/', 'm/s', 2],
	['m/s', 2, 'Backspace', 'ms', 1],
	['m/s', 1, 'Delete', 'ms', 1],
	['m^2*s/kg^3', 6, 'Backspace', 'm^2*skg^3', 5],
	['/s^2', 1, 'Backspace', 's^2', 0],
	['m/', 1, 'Delete', 'm', 1],
	['', 0, '*', '*', 1],
	['m*s', 1, '*', 'm**s', 2],
	['m**', 3, '*', 'm***', 4],
	['m^23', 3, ' ', 'm^2*^3', 4],
	['m^23', 3, '*', 'm^2*^3', 4],
	['m^2*^3', 4, 'Backspace', 'm^23', 3],
	['m^2*^3', 3, 'Delete', 'm^23', 3],
	['m^12', 3, '/', 'm^1/^2', 4],
	['m^1/^2', 4, 'Backspace', 'm^12', 3],
	['m^1/^2', 3, 'Delete', 'm^12', 3],
	['kg*m^23', 4, '/', 'kg*m/^23', 5],
	['kg*m/^23', 5, 'Backspace', 'kg*m^23', 4],
	['m/', 2, '*', 'm/*', 3],
	['m*', 2, '^', 'm*^', 3],
	['m*^', 3, '2', 'm*^2', 4],
	['m*^2', 2, '^', 'm*^2', 3],
	['m*^2', 3, '1', 'm*^12', 4],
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
	const edited = editUnit({ draft: text, selection: caretAt(offset) }, key)
	expect(edited.draft).toBe(expected)
	expect(edited.selection).toEqual(caretAt(expectedOffset))
})

it.each([['', 0], ['m*', 2], ['m**s', 2], ['m*^2', 2], ['m/', 2]])('ignores digits at the empty symbol in %j at position %i', (text, offset) => {
	const state = { draft: text, selection: caretAt(offset) }
	expect(editUnit(state, '2')).toBe(state)
})

it.each([
	['kg/m*s', 2, 3, 'kgm*s'],
	['kg*m/s^2*g', 3, 8, 'kg*g'],
	['kg/s^123*m', 2, 6, 'kg^23*m'],
])('joins the remaining factors after deleting a selection across %s', (text, anchor, focus, expected) => {
	const edited = editUnit({ draft: text, selection: { anchor, focus } }, 'Delete')
	expect(edited).toEqual({ draft: expected, selection: caretAt(2) })
})

it.each([
	['k|m*s|', 'k|'],
	['k|g/m|m', 'k|m'],
	['k|g/m|m^2', 'k|m^2'],
	['kg^2|3/m|m', 'kg^2|*m'],
	['s^2|3*m|g', 's^2*|g'],
	['s^|23*m|g', 's^|*g'],
	['s|^23*m|g', 's|g'],
	['s^2|*|m^3', 's^2*|m^3'],
	['m|*s|^2', 'm|^2'],
	['m^1|2*g^3|4', 'm^1|4'],
	['m^1|2/g^3|4', 'm^1|4'],
	['m^1|/g^|2', 'm^1|2'],
	['kg*m|/s|^2', 'kg*m|^2'],
	['m^1|2/g^|-4', 'm^1|*^-4'],
	['s|*m^2|3', 's|^3'],
	['m^1|2*g^|-4', 'm^1*|^-4'],
	['s|^2|3', 's|^3'],
	['kg/s^23|*m|g', 'kg/s^23*|g'],
])('deletes a selection in %s to get %s', (current, expected) => {
	const draft = current.replaceAll('|', '')
	const start = current.indexOf('|')
	const end = current.lastIndexOf('|') - 1
	const result = { draft: expected.replace('|', ''), selection: caretAt(expected.indexOf('|')) }
	expect(editUnit({ draft, selection: { anchor: start, focus: end } }, 'Delete')).toEqual(result)
	expect(editUnit({ draft, selection: { anchor: end, focus: start } }, 'Backspace')).toEqual(result)
})

it('only deletes a selected range if the replacement key works at the resulting caret', () => {
	const draft = 's^23*mg'
	const state = { draft, selection: { anchor: 3, focus: 6 } }
	expect(editUnit(state, '2')).toBe(state)
	expect(editUnit(state, 'k')).toEqual({ draft: 's^2*kg', selection: caretAt(5) })
	expect(editUnit(state, 'ArrowLeft')).toEqual({ draft, selection: caretAt(3) })
	expect(editUnit({ draft, selection: { anchor: 2, focus: 6 } }, '2')).toEqual({ draft: 's^2*g', selection: caretAt(3) })
})

it('clears the exponent position when deleting all selected digits', () => {
	const state = { draft: 'm^23*s', selection: { anchor: 4, focus: 2 } }
	const edited = editUnit(state, 'Delete')
	expect(edited.draft).toBe('m*s')
	expect(edited.selection).toEqual(caretAt(1))
	expect(editUnit(edited, 'ArrowRight').selection).toEqual(caretAt(2))
})

it('leaves the empty factor ready for text after removing its selected exponent', () => {
	const state = { draft: 'm*^23*s', selection: { anchor: 5, focus: 3 } }
	const edited = editUnit(state, 'Backspace')
	expect(edited).toEqual({ draft: 'm**s', selection: caretAt(2) })
	expect(editUnit(edited, 'g').draft).toBe('m*g*s')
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
	const empty = { draft: '', selection: caretAt(0) }
	const edited = [...alias].reduce((state, key) => editUnit(state, key), empty)
	expect(edited).toEqual({ draft: symbol, selection: caretAt(symbol.length) })
})

it('keeps the caret between the prefix and unit when replacing a prefix alias in place', () => {
	const state = { draft: 'mm^2*s', selection: caretAt(1) }
	expect(editUnit(state, 'u')).toEqual({ draft: 'μm^2*s', selection: caretAt(1) })
})

it('only visits the position before an implicit numerator when extending a selection', () => {
	const state = { draft: '/s', selection: caretAt(0) }
	expect(editUnit(state, 'ArrowLeft')).toBe(state)
	const numerator = editUnit(state, 'ArrowLeft', { extend: true })
	expect(numerator.selection).toEqual({ anchor: 0, focus: -1 })
	expect(editUnit(numerator, 'Delete')).toEqual(state)
	expect(editUnit(numerator, 'ArrowRight')).toEqual(state)
})
