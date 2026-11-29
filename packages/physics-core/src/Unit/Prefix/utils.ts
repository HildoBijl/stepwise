import { type Prefix } from './Prefix.ts'
import { prefixList, prefixes } from './prefixes.ts'

export function findPrefix(str?: string): Prefix | undefined {
	if (!str) return undefined

	// Try an exact match.
	const exact = Object.hasOwn(prefixes, str) ? prefixes[str] : prefixList.find(prefix => prefix.equalsString(str))
	if (exact) return exact

	// Try a case-insensitive match.
	const folded = str.toLowerCase()
	const matches = prefixList.filter(prefix => prefix.aliases.some(alias => alias.toLowerCase() === folded))
	return matches.length === 1 ? matches[0] : undefined
}
