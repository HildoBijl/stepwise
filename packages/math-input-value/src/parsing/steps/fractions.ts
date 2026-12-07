import { type InterpretationSettings } from '../../settings/index.ts'
import { constructDefinitions } from '../../definitions/index.ts'
import type { ExpressionValue, ExpressionTextCursor } from '../../types/index.ts'
import { getExpressionStartCursor, getExpressionEndCursor, sliceExpressionValue, shiftExpressionTextCursorRight } from '../../utils/index.ts'

import { findClosingBracket, findEndOfFactor } from '../support.ts'

// Turn slashes into fractions.
export function parseFractions(value: ExpressionValue, settings: InterpretationSettings, parseExpressionValue: (value: ExpressionValue, settings: InterpretationSettings) => ExpressionValue): ExpressionValue {
	const findNextSlash = () => {
		const part = value.findIndex(part => typeof part === 'string' && part.includes('/'))
		return part === -1 ? undefined : { part, cursor: (value[part] as string).indexOf('/') }
	}
	for (let nextSymbol = findNextSlash(); nextSymbol; nextSymbol = findNextSlash()) value = replaceSlashWithFraction(value, nextSymbol, settings, parseExpressionValue)
	return value
}

// Turn a fraction at a given position into a fraction construct.
function replaceSlashWithFraction(value: ExpressionValue, cursor: ExpressionTextCursor, settings: InterpretationSettings, parseExpressionValue: (value: ExpressionValue, settings: InterpretationSettings) => ExpressionValue): ExpressionValue {
	const start = getExpressionStartCursor(value)
	const beforeSymbol = cursor
	const afterSymbol = shiftExpressionTextCursorRight(cursor)
	const leftSide = findEndOfFactor(value, beforeSymbol, false)
	const rightSide = findEndOfFactor(value, afterSymbol, true, true)
	const end = getExpressionEndCursor(value)
	const numerator = removeSurroundingBrackets(parseExpressionValue(sliceExpressionValue(value, leftSide, beforeSymbol) as ExpressionValue, settings))
	const denominator = removeSurroundingBrackets(parseExpressionValue(sliceExpressionValue(value, afterSymbol, rightSide) as ExpressionValue, settings))
	return [
		...sliceExpressionValue(value, start, leftSide) as ExpressionValue,
		{ type: 'Fraction', alias: constructDefinitions.Fraction.aliases[0], numerator, denominator },
		...sliceExpressionValue(value, rightSide, end) as ExpressionValue,
	]
}

// Remove a matching pair that encloses the entire operand.
function removeSurroundingBrackets(value: ExpressionValue): ExpressionValue {
	if (typeof value[0] !== 'string' || !value[0].startsWith('(')) return value
	const afterOpening = { part: 0, cursor: 1 }
	const closing = findClosingBracket(value, afterOpening)
	const end = getExpressionEndCursor(value)
	if (closing.part !== end.part || closing.cursor !== end.cursor - 1) return value
	return sliceExpressionValue(value, afterOpening, closing)
}
