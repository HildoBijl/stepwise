import { describe, expect, test } from 'vitest'

import { UnitDefinition } from '../UnitDefinition/index.ts'
import { Prefix } from '../Prefix/index.ts'

import { Unit, asUnit } from './Unit.ts'
import { unitsEqual, unitsEquivalent, unitsCompatible } from './comparisonFunctions.ts'
import { interpretUnitInputValue } from './inputValue.ts'
import { deserializeUnit, isSerializedUnit, isUnitStorageValue, serializeUnit } from './serialization.ts'

describe('Unit', () => {
	describe('construction', () => {
		test('constructs from strings', () => {
			expect(new Unit('kg * m / s^2').toString()).toBe('kg * m / s^2')
			expect(new Unit('m').toStorageValue()).toEqual({ numerator: [{ unit: 'm' }] })
			expect(new Unit('m / s^2').toStorageValue()).toEqual({ numerator: [{ unit: 'm' }], denominator: [{ unit: 's', power: 2 }] })
			expect(new Unit('/m').toStorageValue()).toEqual({ denominator: [{ unit: 'm' }] })
		})
		test('constructs from storage values', () => {
			const unit = new Unit({ numerator: [{ prefix: 'k', unit: 'g' }, { unit: 'm' }], denominator: [{ unit: 's', power: 2 }] })
			expect(unit.toString()).toBe('kg * m / s^2')
		})
		test.each([
			['DEGC', '°C'],
			['degc', '°C'],
			['OHM', 'Ω'],
			['kOhM', 'kΩ'],
			['MUm', 'μm'],
			['mA', 'mA'],
			['MA', 'MA'],
			['GC', 'GC'],
		])('interprets %s as %s', (text, expected) => {
			expect(new Unit(text).toString()).toBe(expected)
			expect(interpretUnitInputValue({ numerator: [{ text }] }).toString()).toBe(expected)
		})
		test('interprets dC as decicoulombs and requires the case of ordinary symbols', () => {
			expect(new Unit('dC').toStorageValue()).toEqual({ numerator: [{ prefix: 'd', unit: 'C' }] })
			expect(() => new Unit('gC')).toThrow()
			expect(() => new Unit('pa')).toThrow()
		})
		test('asUnit keeps existing Unit instances', () => {
			const unit = new Unit('kg * m / s^2')
			expect(asUnit(unit)).toBe(unit)
			expect(asUnit('kg * m / s^2')).toEqual(unit)
		})
		test('throws on invalid units', () => {
			expect(() => new Unit('unknown')).toThrow()
			expect(() => new Unit('m / s / kg')).toThrow()
			expect(() => new Unit('(m * s)')).toThrow()
		})
		test('rejects partially parsed input powers', () => {
			expect(() => interpretUnitInputValue({ numerator: [{ text: 'm', power: '2junk' }] })).toThrow(/power/)
		})
	})

	describe('definitions', () => {
		test('rejects inconsistent prefixes and base units', () => {
			expect(() => new Prefix({ symbol: '', name: 'empty', exponent: 1 })).toThrow(/non-empty/)
			expect(() => new UnitDefinition({ symbol: 'x', name: 'example', base: true, standard: false, toStandard: { unit: 'm' } })).toThrow(/base unit/)
			expect(() => new UnitDefinition({ symbol: 'x', name: 'example', toStandard: { unit: 'm', factor: Infinity } })).toThrow(/finite/)
		})
	})

	describe('display', () => {
		test('converts to strings', () => {
			expect(new Unit('').toString()).toBe('1')
			expect(new Unit('m').toString()).toBe('m')
			expect(new Unit('m * kg / s^2').toString()).toBe('m * kg / s^2')
			expect(new Unit('1 / s').toString()).toBe('1 / s')
		})
	})

	describe('basic properties', () => {
		test('detects empty forms', () => {
			expect(new Unit('').isEmpty()).toBe(true)
			expect(new Unit('m').isEmpty()).toBe(false)
		})
		test('detects standard prefix forms', () => {
			expect(new Unit('m').usesStandardPrefixes()).toBe(true)
			expect(new Unit('km').usesStandardPrefixes()).toBe(false)
			expect(new Unit('kg').usesStandardPrefixes()).toBe(true)
		})
		test('detects standard unit forms', () => {
			expect(new Unit('m').isInStandardUnits()).toBe(true)
			expect(new Unit('bar').isInStandardUnits()).toBe(false)
		})
		test('detects base forms', () => {
			expect(new Unit('m').isInBaseUnits()).toBe(true)
			expect(new Unit('N').isInBaseUnits()).toBe(false)
		})
	})

	describe('arithmetic', () => {
		test('inverts units', () => {
			expect(new Unit('m / s').invert().toString()).toBe('s / m')
			expect(new Unit('').invert()).toEqual(new Unit(''))
		})
		test('multiplies and divides units', () => {
			expect(new Unit('m').multiply('s').toString()).toBe('m * s')
			expect(new Unit('m').divide('s').toString()).toBe('m / s')
			expect(new Unit('').multiply('m').toString()).toBe('m')
			expect(new Unit('m').multiply('').toString()).toBe('m')
		})
		test('takes powers of units', () => {
			expect(new Unit('m / s^2').toPower(3).toString()).toBe('m^3 / s^6')
			expect(new Unit('m / s').toPower(-1).toString()).toBe('s / m')
			expect(new Unit('m / s').toPower(0).toString()).toBe('1')
			const unit = new Unit('m / s')
			expect(unit.toPower(1)).toBe(unit)
		})
	})

	describe('simplification', () => {
		test('combines equal unit factors', () => {
			expect(new Unit('dm^3 * dm^2 / dm^9').combineLikeFactors().toString()).toBe('1 / dm^4')
			expect(new Unit('m * s / m').combineLikeFactors().toString()).toBe('s')
			const unit = new Unit('m * s')
			expect(unit.combineLikeFactors()).toBe(unit)
		})
		test('sorts units', () => {
			expect(new Unit('s * kg * m').sortFactors().toString()).toBe('kg * m * s')
		})
		test('removes prefixes and returns transformation data', () => {
			expect(new Unit('km').normalizePrefixesWithData()).toEqual({ unit: new Unit('m'), decimalExponent: 3, factor: 1, offset: 0 })
			expect(new Unit('ms').normalizePrefixesWithData()).toEqual({ unit: new Unit('s'), decimalExponent: -3, factor: 1, offset: 0 })
			expect(new Unit('km^2 / ms').normalizePrefixesWithData()).toEqual({ unit: new Unit('m^2 / s'), decimalExponent: 9, factor: 1, offset: 0 })
		})
		test('converts to standard units and returns transformation data', () => {
			expect(new Unit('bar').toStandardUnitsWithData()).toEqual({ unit: new Unit('Pa'), decimalExponent: 5, factor: 1, offset: 0 })
			expect(new Unit('l').toStandardUnitsWithData()).toEqual({ unit: new Unit('m^3'), decimalExponent: -3, factor: 1, offset: 0 })
			expect(new Unit('°').toStandardUnitsWithData()).toEqual({ unit: new Unit('rad'), decimalExponent: 0, factor: Math.PI / 180, offset: 0 })
			expect(new Unit('°C').toStandardUnitsWithData()).toEqual({ unit: new Unit('K'), decimalExponent: 0, factor: 1, offset: 273.15 })
			expect(new Unit('J / °C').toStandardUnitsWithData().offset).toBe(0)
		})
		test('converts to base units', () => {
			expect(new Unit('N').toBaseUnits().toString()).toBe('kg * m / s^2')
			expect(new Unit('J').toBaseUnits().toString()).toBe('kg * m^2 / s^2')
			expect(new Unit('Hz').toBaseUnits().toString()).toBe('1 / s')
		})
		test('simplifies according to target', () => {
			expect(new Unit('km').simplifyWithData({ target: 'normalizedPrefixes' })).toEqual({ unit: new Unit('m'), decimalExponent: 3, factor: 1, offset: 0 })
			expect(new Unit('bar').simplifyWithData({ target: 'normalizedPrefixes' })).toEqual({ unit: new Unit('bar'), decimalExponent: 0, factor: 1, offset: 0 })
			expect(new Unit('bar').simplifyWithData({ target: 'standard' })).toEqual({ unit: new Unit('Pa'), decimalExponent: 5, factor: 1, offset: 0 })
			expect(new Unit('N').simplifyWithData({ target: 'standard' }).unit.toString()).toBe('N')
			expect(new Unit('N').simplifyWithData({ target: 'base' }).unit.toString()).toBe('kg * m / s^2')
		})
	})

	describe('comparison', () => {
		test('checks exact equality', () => {
			expect(new Unit('m * s').equals('m * s', { target: 'unchanged' })).toBe(true)
			expect(new Unit('m * s').equals('s * m', { target: 'unchanged' })).toBe(true)
			expect(new Unit('m^2 / m').equals('m', { target: 'unchanged' })).toBe(true)
			expect(new Unit('km * ms').equals('ks * mm', { target: 'unchanged' })).toBe(false)
			expect(unitsEqual('m * s', 's * m')).toBe(true)
			expect(unitsEqual('km * ms', 'ks * mm')).toBe(false)
		})
		test('checks equality without prefixes', () => {
			expect(new Unit('km * ms').equals('ks * mm', { target: 'normalizedPrefixes', checkSize: true })).toBe(true)
			expect(new Unit('km').equals('m', { target: 'normalizedPrefixes', checkSize: false })).toBe(true)
			expect(new Unit('km').equals('m', { target: 'normalizedPrefixes', checkSize: true })).toBe(false)
		})
		test('checks equality in standard units', () => {
			expect(new Unit('bar').equals('Pa', { target: 'standard', checkSize: false })).toBe(true)
			expect(new Unit('bar').equals('Pa', { target: 'standard', checkSize: true })).toBe(false)
			expect(new Unit('bar').equals('N / m^2', { target: 'standard', checkSize: false })).toBe(false)
		})
		test('checks equality in base units', () => {
			expect(new Unit('Pa').equals('kg / m * s^2', { target: 'base', checkSize: true })).toBe(true)
			expect(new Unit('bar').equals('kg / m * s^2', { target: 'base', checkSize: false })).toBe(true)
			expect(new Unit('bar').equals('kg / m * s^2', { target: 'base', checkSize: true })).toBe(false)
			expect(unitsEquivalent('Pa', 'kg / m * s^2')).toBe(true)
			expect(unitsEquivalent('bar', 'Pa')).toBe(false)
			expect(unitsCompatible('bar', 'Pa')).toBe(true)
			expect(unitsCompatible('m', 's')).toBe(false)
		})
		test('returns structured equality results', () => {
			const result = new Unit('m').checkEquality('km', { target: 'normalizedPrefixes' })
			expect(result.form.equal).toBe(true)
			expect(result.size.equal).toBe(false)
			expect(result.size.decimalExponentDifference).toBe(3)
			expect(result.equal).toBe(false)
		})
		test('rejects invalid equality and simplification options', () => {
			expect(() => new Unit('m').simplifyWithData({ target: 'invalid' as never })).toThrow(/target/)
			expect(() => new Unit('m').equals('m', { checkSize: 'yes' as never })).toThrow(/boolean/)
		})
	})

	describe('serialization', () => {
		test('serializes and deserializes validated units', () => {
			const unit = new Unit('kg * m / s^2')
			const serialized = serializeUnit(unit)
			expect(isUnitStorageValue(serialized.value)).toBe(true)
			expect(isUnitStorageValue({ numerator: new Array(1) })).toBe(false)
			expect(isUnitStorageValue({ numerator: [{ unit: 'm', power: 0 }] })).toBe(false)
			expect(isSerializedUnit(serialized)).toBe(true)
			expect(deserializeUnit(serialized)).toEqual(unit)
		})
		test('rejects malformed serialized units', () => {
			expect(() => deserializeUnit({ type: 'PrecisionNumber', value: {} })).toThrow(/serialized Unit/)
			expect(() => deserializeUnit({ type: 'Unit', value: { numerator: [{ unit: 'm', extra: true }] } })).toThrow(/serialized Unit/)
		})
	})
})
