import { type UnitDefinition } from './UnitDefinition.ts'
import { unitDefinitions, unitDefinitionList } from './unitDefinitions.ts'

export function findExactUnitDefinition(str: string): UnitDefinition | undefined {
	return Object.hasOwn(unitDefinitions, str) ? unitDefinitions[str] : unitDefinitionList.find(unit => unit.equalsString(str))
}

export function findUnitDefinition(str: string): UnitDefinition | undefined {
	// Try an exact match.
	const exact = findExactUnitDefinition(str)
	if (exact) return exact

	// Try a case-insensitive match.
	const folded = str.toLowerCase()
	const matches = unitDefinitionList.filter(unit => unit.aliases.some(alias => alias.toLowerCase() === folded))
	return matches.length === 1 ? matches[0] : undefined
}
