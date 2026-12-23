import { indexOfAnyCharacter, last, InterpretationError } from '@step-wise/js-utils'

import { opensExternalBracketGroup } from '../definitions/index.ts'
import { type ExpressionTextCursor, type InputValuePart, isTextPart } from '../types/index.ts'

export const roundBrackets = ['(', ')'] as const
export const squareBrackets = ['[', ']'] as const
export type BracketPair = typeof roundBrackets | typeof squareBrackets

type TargetSymbol = string | string[] | ((symbol: string | InputValuePart) => boolean)
type BracketMatch = { opening: ExpressionTextCursor, closing: ExpressionTextCursor }

// Walk through an expression and find a wanted character at net bracket count zero.
export function findCursorAtBracketDepthZero(value: InputValuePart[], cursor: ExpressionTextCursor, target: TargetSymbol, searchRight = true, skipStartingCursor = false, brackets: BracketPair = roundBrackets): ExpressionTextCursor {
	const isTarget = typeof target === 'function' ? target : (symbol: string | InputValuePart) => typeof symbol === 'string' && (Array.isArray(target) ? target : [target]).includes(symbol)

	// Define iterators.
	let { part: partIterator, cursor: cursorIterator } = cursor
	let bracketCount = 0

	// Define supporting handlers.
	const getCurrentTextPart = () => {
		const element = value[partIterator]
		if (!isTextPart(element)) throw new Error('Cursor must point to a text part.')
		return element
	}
	const hasNextSymbol = () => {
		const currentString = getCurrentTextPart()
		return searchRight ? partIterator < value.length - 1 || cursorIterator < currentString.length : partIterator > 0 || cursorIterator > 0
	}
	const getNextSymbol = (): string | InputValuePart => {
		const currentString = getCurrentTextPart()
		if (searchRight) {
			if (cursorIterator === currentString.length) return value[partIterator + 1]
			return currentString[cursorIterator]
		}
		if (cursorIterator === 0) return value[partIterator - 1]
		return currentString[cursorIterator - 1]
	}
	const shiftCursor = () => {
		const currentString = getCurrentTextPart()
		if (searchRight) {
			if (cursorIterator === currentString.length) {
				partIterator += 2
				cursorIterator = 0
			} else cursorIterator++
		} else {
			if (cursorIterator === 0) {
				partIterator -= 2
				cursorIterator = getCurrentTextPart().length
			} else cursorIterator--
		}
	}

	// Walk through the expression.
	let isFirst = true
	while (hasNextSymbol()) {
		const nextSymbol = getNextSymbol()

		// Return on a wanted character at bracket count zero.
		if (bracketCount <= 0 && isTarget(nextSymbol) && (!skipStartingCursor || !isFirst)) return { part: partIterator, cursor: cursorIterator }

		// Adjust bracket count. Constructs with an external group count as a round opening bracket too.
		if (nextSymbol === brackets[0]) bracketCount += searchRight ? 1 : -1
		else if (nextSymbol === brackets[1]) bracketCount += searchRight ? -1 : 1
		if (typeof nextSymbol !== 'string' && opensExternalBracketGroup(nextSymbol.type) && brackets[0] === '(') bracketCount += searchRight ? 1 : -1

		// Move to the next symbol.
		shiftCursor()
		isFirst = false
	}

	return { part: partIterator, cursor: cursorIterator }
}

export function findClosingBracket(value: InputValuePart[], cursor: ExpressionTextCursor): ExpressionTextCursor {
	return findCursorAtBracketDepthZero(value, cursor, ')')
}

export function findEndOfFactor(value: InputValuePart[], cursor: ExpressionTextCursor, searchRight = true, skipStartingCursor = false): ExpressionTextCursor {
	const endOfFactorCharacters = ['=', '+', '-', '±', '*', '/', ' ', searchRight ? ')' : '(']
	return findCursorAtBracketDepthZero(value, cursor, symbol => typeof symbol === 'string'
		? endOfFactorCharacters.includes(symbol)
		: !searchRight && opensExternalBracketGroup(symbol.type), searchRight, skipStartingCursor)
}

export function findEndOfExponent(value: InputValuePart[], cursor: ExpressionTextCursor): ExpressionTextCursor {
	const endOfExponentCharacters = ['=', '+', '-', '±', '*', '/', ')', '^']
	return findCursorAtBracketDepthZero(value, cursor, endOfExponentCharacters, true, true)
}

type OpeningBracket = {
	bracket: '(' | '['
	opening: ExpressionTextCursor
	closing?: ExpressionTextCursor
	parent?: OpeningBracket
}

export function getTopLevelBracketMatches(value: InputValuePart[], allowUnmatched = false, skipUnmatchedGroup?: (opening: ExpressionTextCursor) => boolean): BracketMatch[] {
	const brackets: OpeningBracket[] = []
	const openingBrackets: OpeningBracket[] = []

	// Define handlers to register bracket cursors.
	const noteOpeningBracket = (bracket: typeof roundBrackets[0] | typeof squareBrackets[0], cursor: ExpressionTextCursor) => {
		const opening = { bracket, opening: cursor, parent: openingBrackets.at(-1) }
		brackets.push(opening)
		openingBrackets.push(opening)
	}
	const noteClosingBracket = (bracket: typeof roundBrackets[1] | typeof squareBrackets[1], cursor: ExpressionTextCursor) => {
		if (openingBrackets.length === 0) {
			if (allowUnmatched) return
			throw new InterpretationError('Could not interpret the expression due to a missing opening bracket.', 'UnmatchedClosingBracket', cursor)
		}

		const openingBracket = last(openingBrackets)
		const expectedClosingBracket = openingBracket.bracket === roundBrackets[0] ? roundBrackets[1] : squareBrackets[1]
		if (bracket !== expectedClosingBracket) {
			if (allowUnmatched) return
			throw new InterpretationError('Could not interpret the expression part due to a missing closing bracket.', 'UnmatchedOpeningBracket', openingBracket.opening)
		}

		openingBracket.closing = cursor
		openingBrackets.pop()
	}

	// Walk through the expression to find the bracket pairs.
	value.forEach((element, part) => {
		// Check for special function that counts as opening bracket.
		if (typeof element !== 'string' && opensExternalBracketGroup(element.type)) noteOpeningBracket(roundBrackets[0], { part, cursor: 0 })
		if (!isTextPart(element)) return

		// Walk through the text part.
		const textPart = element
		const getNextBracket = (fromCursor = -1) => indexOfAnyCharacter(textPart, ['(', ')', '[', ']'], fromCursor + 1)
		for (let nextBracket = getNextBracket(); nextBracket !== -1; nextBracket = getNextBracket(nextBracket)) {
			const bracketCursor = { part, cursor: nextBracket }
			const bracket = textPart[nextBracket]
			if (bracket === roundBrackets[0] || bracket === squareBrackets[0]) noteOpeningBracket(bracket, bracketCursor)
			else noteClosingBracket(bracket as typeof roundBrackets[1] | typeof squareBrackets[1], bracketCursor)
		}
	})

	// Finalize the bracket pairing.
	if (!allowUnmatched && openingBrackets.length > 0) throw new InterpretationError('Could not interpret the expression part due to a missing closing bracket.', 'UnmatchedOpeningBracket', last(openingBrackets).opening)
	return brackets.flatMap(({ opening, closing, parent }) => {
		if (!closing) return []
		for (let ancestor = parent; ancestor; ancestor = ancestor.parent) {
			if (ancestor.closing || skipUnmatchedGroup?.(ancestor.opening)) return []
		}
		return [{ opening, closing }]
	})
}
