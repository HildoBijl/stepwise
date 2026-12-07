import { type ExpressionValue, findEndOfFactor, parseExpressionInputValue } from '@step-wise/math-input-value'

import { normalizeDecimalPoints } from '../settings/index.ts'

import { type EditOptions, constructAllowed, editableText, textAllowed } from './editing.ts'
import { type EditorState, getGroup, getSlotValue, getSlots, mapExpressionText, prepareEditorTree, replaceRange, samePosition, selectedRange, slice } from './tree.ts'

const emptySlot = '□'
const literalBrackets = ['(', ')', '[', ']']
const clipboardEscape = /\\([()[\]~:])/g
const escapedCharacters = ['\ue000', '\ue001', '\ue002', '\ue003']
const syntheticClose = '\ue004'
const commandBoundary = '\ue005'

// Escape unmatched brackets in clipboard fragments so they survive parsing around structured slots.
function markUnmatchedBrackets(value: ExpressionValue) {
	const openings: { part: number, offset: number, closes: string }[] = []
	const unmatched = new Map<number, Set<number>>()
	const mark = (part: number, offset: number) => {
		const offsets = unmatched.get(part) ?? new Set<number>()
		offsets.add(offset)
		unmatched.set(part, offsets)
	}
	value.forEach((node, part) => {
		if (typeof node !== 'string') {
			if (node.type === 'Logarithm') openings.push({ part, offset: -1, closes: ')' })
			return
		}
		for (let offset = 0; offset < node.length; offset++) {
			const char = node[offset]
			if (char === '(' || char === '[') openings.push({ part, offset, closes: char === '(' ? ')' : ']' })
			if (char !== ')' && char !== ']') continue
			if (openings.at(-1)?.closes === char) openings.pop()
			else mark(part, offset)
		}
	})
	for (const { part, offset } of openings) if (offset >= 0) mark(part, offset)
	return { unmatched, trailing: '\\~'.repeat(openings.filter(({ offset }) => offset < 0).length) }
}

function isBareOperand(value: ExpressionValue): boolean {
	const [text] = value
	if (value.length !== 1 || typeof text !== 'string' || text.startsWith('(')) return false
	return findEndOfFactor(value, { part: 0, cursor: 0 }).cursor === text.length
}

function needsFractionBoundary(text: ExpressionValue[number] | undefined, hasNeighbor: boolean, before: boolean, escape: boolean): boolean {
	if (typeof text !== 'string') return false
	if (!text) return hasNeighbor
	if (escape) return true
	const edge = before ? text.at(-1)! : text[0]
	return !'=+-±*/'.includes(edge) && edge !== (before ? '(' : ')')
}

function serialize(value: ExpressionValue, escape: boolean): string {
	const write = (inner: ExpressionValue) => serialize(inner, escape) || emptySlot
	const operand = (inner: ExpressionValue) => !escape && isBareOperand(inner) ? serialize(inner, false) : `(${write(inner)})`
	const escapes = escape ? markUnmatchedBrackets(value) : undefined
	return value.map((part, index) => {
		if (typeof part === 'string') {
			const offsets = escapes?.unmatched.get(index)
			return offsets ? part.split('').map((character, offset) => offsets.has(offset) ? '\\' + character : character).join('') : part
		}
		const previous = value[index - 1]
		// Freeze the boundary where an implicit multiplication is followed by a named construct.
		const boundary = escape && typeof previous === 'string' && /\p{L}$/u.test(previous) ? '\\:' : ''
		switch (part.type) {
			case 'Fraction': {
				const left = needsFractionBoundary(previous, index > 1, true, escape) ? ' ' : ''
				const right = needsFractionBoundary(value[index + 1], index < value.length - 2, false, escape) ? ' ' : ''
				return `${left}${operand(part.numerator)}/${operand(part.denominator)}${right}`
			}
			case 'SquareRoot': return `${boundary}sqrt(${write(part.radicand)})`
			case 'Root': return `${boundary}root[${write(part.degree)}](${write(part.radicand)})`
			case 'Logarithm': return `${boundary}log[${write(part.base)}](`
			case 'Accent': return `${boundary}${part.name}(${part.value || emptySlot})`
			case 'SubSup': return `${part.subscript === undefined ? '' : `_(${part.subscript || emptySlot})`}${part.superscript === undefined ? '' : `^(${write(part.superscript)})`}`
		}
	}).join('').replace(/ {2,}/g, ' ') + (escapes?.trailing ?? '')
}

function equalForClipboard(first: ExpressionValue, second: ExpressionValue): boolean {
	const withoutAlias = (key: string, value: unknown) => key === 'alias' ? undefined : value
	return JSON.stringify(first, withoutAlias) === JSON.stringify(second, withoutAlias)
}

export function copyExpression(state: EditorState, options: EditOptions): string {
	const [start, end] = selectedRange(state.draft, state.selection)
	if (samePosition(start, end)) return ''
	const fragment = slice(getGroup(state.draft, start.path), start, end)
	const canonical = mapExpressionText(fragment, options.notation.normalize)
	const text = serialize(canonical, false)
	try {
		if (equalForClipboard(canonical, parseClipboard(text))) return text
	} catch { /* Group operands and escape literal delimiters if needed for an exact copy. */ }
	return serialize(canonical, true)
}

function parseClipboard(text: string): ExpressionValue {
	const source = text.replace(clipboardEscape, (_, character: string) => {
		if (character === '~') return syntheticClose + ')'
		if (character === ':') return commandBoundary
		return escapedCharacters[literalBrackets.indexOf(character)]
	})
	const parsed = prepareEditorTree(parseExpressionInputValue(source).value)
	const restoreText = (value: string) => escapedCharacters.reduce((text, character, index) => {
		return text.replaceAll(character, literalBrackets[index])
	}, value.replaceAll(emptySlot, '').replaceAll(syntheticClose + ')', '').replaceAll(commandBoundary, ''))
	const restore = (value: ExpressionValue): ExpressionValue => value.map(node => {
		if (typeof node === 'string') return restoreText(node)
		let next = node
		for (const slot of getSlots(node)) {
			const content = getSlotValue(node, slot)
			next = { ...next, [slot]: typeof content === 'string' ? restoreText(content) : restore(content) }
		}
		return next
	})
	return restore(parsed)
}

function fragmentAllowed(value: ExpressionValue, options: EditOptions): boolean {
	if (!options.features.brackets && hasGroupingBrackets(value, options.notation)) return false
	return value.every(part => {
		if (typeof part === 'string') return textAllowed(part, options)
		if (part.type === 'Fraction' && !options.features.division) return false
		if (part.type === 'SubSup' && (part.subscript !== undefined && !options.features.subscripts || part.superscript !== undefined && !options.features.powers)) return false
		if (part.type === 'Accent' && !constructAllowed(part.name, options.features)) return false
		if ((part.type === 'Root' || part.type === 'SquareRoot' || part.type === 'Logarithm') && !constructAllowed(part.type, options.features)) return false
		return getSlots(part).every(slot => {
			const value = getSlotValue(part, slot)
			return typeof value === 'string'
				? (options.features.brackets || !/[()[\]]/.test(value)) && textAllowed(value, options)
				: fragmentAllowed(value, options)
		})
	})
}

function hasGroupingBrackets(value: ExpressionValue, notation: EditOptions['notation']): boolean {
	let argumentsOpen = 0
	for (const part of value) {
		if (typeof part !== 'string') {
			// A structured logarithm opens its argument in the following text.
			if (part.type === 'Logarithm') argumentsOpen++
			continue
		}
		for (const [token] of part.matchAll(/\p{L}+\(|[()[\]]/gu)) {
			if (token === ')') {
				if (argumentsOpen === 0) return true
				argumentsOpen--
			} else if (token.endsWith('(') && notation.command(token.slice(0, -1))) {
				argumentsOpen++
			} else return true
		}
	}
	return false
}

export function pasteExpression(state: EditorState, clipboard: string, options: EditOptions): EditorState | undefined {
	const text = normalizeDecimalPoints(clipboard.trim().replaceAll('−', '-').replace(/[×·⋅]/g, '*').replace(/\s+/g, ' '))
	if (!text || text.length > 10_000 || !editableText.test(text.replace(clipboardEscape, '0').replaceAll(emptySlot, '0'))) return undefined

	const [start, end] = selectedRange(state.draft, state.selection)
	const slot = start.path.at(-1)?.slot
	if (slot === 'subscript' || slot === 'value') {
		if (!/^[\p{L}\p{N}.+\-=]+$/u.test(text) || !textAllowed(text, options)) return undefined
		return replaceRange(state, start, end, [text])
	}

	let fragment: ExpressionValue
	try {
		fragment = parseClipboard(text)
	} catch {
		// Keep unfinished text editable when it contains no structured syntax.
		if (/[/^_\\]/.test(text) || text.includes(emptySlot)) return undefined
		fragment = [text]
	}
	if (!fragmentAllowed(fragment, options)) return undefined
	return replaceRange(state, start, end, fragment)
}
