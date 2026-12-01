import { expect, it } from 'vitest'

import { hydrateUnit, normalizeUnit } from './draft.ts'

it('preserves the stored unit shape and canonicalizes recognized aliases', () => {
	const stored = { numerator: [{ text: 'kΩ' }], denominator: [{ text: 's', power: '2' }] }
	expect(hydrateUnit(stored)).toBe('kΩ/s^2')
	expect(normalizeUnit(hydrateUnit(stored))).toEqual(stored)
	expect(normalizeUnit('kOhm/s^2')).toEqual(stored)
	expect(normalizeUnit('m^')).toEqual({ numerator: [{ text: 'm' }] })
	expect(normalizeUnit('')).toEqual({})
	expect(normalizeUnit('/s')).toEqual({ denominator: [{ text: 's' }] })
	expect(hydrateUnit({ denominator: [{ text: 's' }] })).toBe('/s')
})

it('preserves empty unit factors in the normalized value', () => {
	expect(normalizeUnit('*m**s*/kg*')).toEqual({
		numerator: [{ text: '' }, { text: 'm' }, { text: '' }, { text: 's' }, { text: '' }],
		denominator: [{ text: 'kg' }, { text: '' }],
	})
	expect(normalizeUnit('m/')).toEqual({ numerator: [{ text: 'm' }], denominator: [{ text: '' }] })
})
