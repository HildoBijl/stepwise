import { type Prefix, prefixes } from '../Prefix/index.ts'
import { type UnitDefinition, findUnitDefinition, specialUnitSymbols } from '../UnitDefinition/index.ts'
import { findExactUnitDefinition } from '../UnitDefinition/utils.ts'

import type { UnitFactorStorageValue } from './serialization.ts'

export const UnitFactorType = 'UnitFactor'
export type UnitFactorType = typeof UnitFactorType

export type UnitFactorParameters = {
	prefix?: Prefix
	unit: UnitDefinition
	power: number
}

export type UnitFactorInput = string | UnitFactorStorageValue | UnitFactorParameters

export const unitFactorBasePattern = `[a-zA-Z${specialUnitSymbols.join('')}]+`
export const unitFactorPattern = `(${unitFactorBasePattern})(\\^(\\d+))?`
export const unitFactorRegex = new RegExp(`^${unitFactorPattern}$`)

// Turn a string like 'muPa^3' into a UnitFactorParameters object.
export function parseUnitFactorString(str: string): UnitFactorParameters {
	// Check the input format.
	str = str.trim()
	if (str === '') throw new Error(`Invalid UnitFactor string given: could not parse an empty string.`)
	const match = unitFactorRegex.exec(str)
	if (!match) throw new Error(`Invalid UnitFactor string given: could not parse "${str}".`)

	// Check that we have known prefixes/units.
	const processedData = interpretPrefixAndUnitDefinitionString(match[1])
	if (!processedData.valid || !processedData.unit.obj) throw new Error(`Invalid UnitFactor string given: could not parse "${str}".`)

	// Assemble the result.
	return {
		prefix: processedData.prefix.obj,
		unit: processedData.unit.obj,
		power: match[3] === undefined ? 1 : parseInt(match[3]),
	}
}

// Define types for the interpretation.
export type InterpretedUnitTextPart<T> = {
	obj?: T
	str: string
	original: string
}
export type InterpretedPrefixAndUnitDefinitionString = {
	prefix: InterpretedUnitTextPart<Prefix>
	unit: InterpretedUnitTextPart<UnitDefinition>
	valid: boolean
}

// Turn a string like 'muPa' into an object with info on the recognized prefix, the recognized unit, and whether the combination is valid. On invalid units, the "valid" flag is false.
export function interpretPrefixAndUnitDefinitionString(text: string): InterpretedPrefixAndUnitDefinitionString {
	// First try exact matches of a unit.
	const noPrefix = { str: '', original: '' }
	const exactUnit = matchUnit(text, noPrefix, findExactUnitDefinition)
	if (exactUnit) return exactUnit

	// Then try exact matches of a prefix+unit combination.
	const exactPrefixes = findMatchingPrefixes(text, false)
	for (const prefix of exactPrefixes) {
		const exact = matchUnit(text, prefix, findExactUnitDefinition)
		if (exact) return exact
	}

	// Then try a case-insensitive match.
	const matchingPrefixes = findMatchingPrefixes(text, true)
	const matches = [noPrefix, ...matchingPrefixes]
		.map(prefix => matchUnit(text, prefix, findUnitDefinition))
		.filter(match => match !== undefined)
	if (matches.length === 1) return matches[0]

	// Nothing found. Try to match the prefix at least.
	const prefix = matches.length === 0 ? matchingPrefixes[0] ?? noPrefix : noPrefix
	const remainder = text.slice(prefix.original.length)
	return {
		prefix,
		unit: { str: remainder, original: remainder },
		valid: false,
	}
}

// Find the prefixes that can be matched to the given string.
function findMatchingPrefixes(text: string, ignoreAliasCase: boolean): InterpretedUnitTextPart<Prefix>[] {
	const folded = text.toLowerCase()
	return Object.values(prefixes).flatMap(prefix => {
		const exact = prefix.findMatchingSymbol(text)
		const alias = ignoreAliasCase ? prefix.aliases.find(alias => folded.startsWith(alias.toLowerCase())) : undefined
		const length = exact?.length ?? alias?.length
		return length ? [{ obj: prefix, str: prefix.symbol, original: text.slice(0, length) }] : []
	})
}

// For a text and a given prefix that's at the start of the text, lookup the corresponding unit object of the unit, with the given lookup function.
function matchUnit(text: string, prefix: InterpretedUnitTextPart<Prefix>, lookup: typeof findUnitDefinition): InterpretedPrefixAndUnitDefinitionString | undefined {
	const original = text.slice(prefix.original.length)
	const unit = lookup(original)
	if (unit) return { prefix, unit: { obj: unit, str: unit.symbol, original }, valid: true }
}
