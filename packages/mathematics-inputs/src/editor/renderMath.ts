import katex from 'katex'

import type { ExpressionValue, InputValuePart } from '@step-wise/math-input-value'

import { type Path, type Position, type Slot, at } from './tree.ts'

type Marker = { start: Position, end: Position, showStart: boolean, showEnd: boolean, highlight: boolean, centeredPlaceholder: boolean, closingMarker?: number }
type Bracket = '(' | ')' | '[' | ']'
type RenderToken = string | { bracket: Bracket, marker: number, functionArgument?: boolean }
const placeholder = '\\htmlClass{MathEditor-emptySlot}{\\square}'
const binary = '+-*±'
const tag = (marker: number, tex: string) => `\\htmlData{math-marker=${marker}}{${tex}}`
const isBracket = (character: string): character is Bracket => /^[()[\]]$/.test(character)

function texCharacter(character: string): string {
	if (character === '*') return '\\cdot'
	if (character === '±') return '\\pm'
	if (character === ' ') return '\\,'
	if (character === '_') return '\\_'
	if (character === '^') return '\\hat{}'
	if (character === 'ο') return 'o'
	if ('ΑΒΕΖΗΙΚΜΝΟΡΤΧ'.includes(character)) return 'ABEZHIKMNOPTX'['ΑΒΕΖΗΙΚΜΝΟΡΤΧ'.indexOf(character)]
	if (/^[\p{L}\p{N}.,+\-±*/=()[\]]$/u.test(character)) return character
	return '\\text{?}'
}

export function renderMath(draft: ExpressionValue, isFunction: (name: string) => boolean, decimalSeparator = '.') {
	const markers: Marker[] = []
	const addMarker = (start: Position, end: Position, showStart: boolean, showEnd: boolean, highlight: boolean, centeredPlaceholder = false) =>
		markers.push({ start, end, showStart, showEnd, highlight, centeredPlaceholder }) - 1
	const mark = (tex: string, start: Position, end: Position, showStart: boolean, showEnd: boolean, highlight: boolean, centeredPlaceholder = false) =>
		tag(addMarker(start, end, showStart, showEnd, highlight, centeredPlaceholder), tex)

	const renderText = (text: string, path: Path, part: number, group: ExpressionValue): RenderToken[] => {
		if (!text) {
			const position = at(path, part)
			const slot = path.at(-1)?.slot
			const showPlaceholder = path.length > 0 && group.length === 1 && slot !== 'subscript' && slot !== 'superscript'
			return [mark(showPlaceholder ? placeholder : '\\vphantom{0}\\kern0pt', position, position, true, false, false, showPlaceholder)]
		}
		const functionStarts = new Set<number>()
		const functionArguments = new Set<number>()
		for (const match of text.matchAll(/\p{L}+(?=\()/gu)) {
			if (!isFunction(match[0])) continue
			functionStarts.add(match.index)
			functionArguments.add(match.index + match[0].length)
		}
		const previous = group[part - 1]
		let offset = 0
		return Array.from(text, (character): RenderToken => {
			const start = offset
			offset += character.length
			const marker = addMarker(at(path, part, start), at(path, part, offset), start === 0, true, true)
			if (isBracket(character)) return { bracket: character, marker, functionArgument: functionArguments.has(start) }
			const tex = character === '.' ? `\\mathord{${texCharacter(decimalSeparator)}}` : texCharacter(character)
			const tagged = tag(marker, tex)
			if (functionStarts.has(start) || functionArguments.has(offset)) {
				const opening = functionStarts.has(start) ? '\\mathop{\\mathrm{' : ''
				const closing = functionArguments.has(offset) ? '}}\\nolimits' : ''
				return opening + tagged + closing
			}
			if (binary.includes(character)) {
				const leftOperand = start === 0
					? typeof previous === 'object' && previous.type !== 'Logarithm'
					: /[\p{L}\p{N}.)\]]/u.test(text[start - 1])
				const rightBoundary = offset === text.length ? part === group.length - 1 : text[offset] === ')' || text[offset] === ']'
				// Give an unfinished binary operation TeX's usual spacing without adding a caret stop.
				return `\\mathbin{${tagged}}${leftOperand && rightBoundary ? '\\mathord{}' : ''}`
			}
			if (character === '=' || character === '<' || character === '>') return `\\mathrel{${tagged}}`
			return tagged
		})
	}

	const renderGroup = (value: ExpressionValue, path: Path): string => renderBrackets(value.flatMap((node, part): RenderToken[] => {
		if (typeof node === 'string') return renderText(node, path, part, value)
		const before = at(path, part - 1, (value[part - 1] as string).length)
		const after = at(path, part + 1)
		const child = (slot: Slot, group: ExpressionValue) => renderGroup(group, [...path, { part, slot }])
		const display = renderNode(node, child)
		if (node.type === 'SubSup') return [renderScripts(node, child, tex => mark(tex, before, after, false, false, true))]
		const tagged = mark(display, before, after, false, false, true)
		return node.type === 'Logarithm' ? [tagged, { bracket: '(', marker: addMarker(before, after, false, false, true), functionArgument: true }] : [tagged]
	}), markers)

	const latex = renderGroup(draft, [])
	return {
		markers,
		html: katex.renderToString(latex, {
			displayMode: true,
			throwOnError: false,
			strict: error => error === 'htmlExtension' ? 'ignore' : 'warn',
			trust: context => (context.command === '\\htmlData' && Object.keys(context.attributes).length === 1 && /^\d+$/.test(context.attributes['data-math-marker'] ?? '')) || (context.command === '\\htmlClass' && context.class === 'MathEditor-emptySlot'),
		}),
	}
}

function renderBrackets(tokens: RenderToken[], markers: Marker[]): string {
	const openings: Exclude<RenderToken, string>[] = []
	const matchedClosings = new Set<number>()
	for (const token of tokens) {
		if (typeof token === 'string') continue
		if (token.bracket === '(' || token.bracket === '[') {
			openings.push(token)
			continue
		}
		const opening = openings.at(-1)
		if (opening?.bracket !== (token.bracket === ')' ? '(' : '[')) continue
		openings.pop()
		markers[opening.marker].closingMarker = token.marker
		matchedClosings.add(token.marker)
	}

	return tokens.map(token => {
		if (typeof token === 'string') return token
		const { bracket, marker, functionArgument } = token
		// KaTeX requires raw delimiters after \left and \right, so the pair shares a wrapper.
		// An opening atom suppresses the extra space before a function's scalable argument.
		if (markers[marker].closingMarker !== undefined) return `${functionArgument ? '\\mathopen{}' : ''}\\htmlData{math-marker=${marker}}{\\left${bracket}`
		if (matchedClosings.has(marker)) return `\\right${bracket}}`
		return `\\math${bracket === '(' || bracket === '[' ? 'open' : 'close'}{${tag(marker, bracket)}}`
	}).join('')
}

function renderNode(node: Exclude<InputValuePart, string>, child: (slot: Slot, group: ExpressionValue) => string): string {
	switch (node.type) {
		case 'Fraction': return `\\frac{${child('numerator', node.numerator)}}{${child('denominator', node.denominator)}}`
		case 'SquareRoot': return `\\sqrt{${child('radicand', node.radicand)}}`
		case 'Root': return `\\sqrt[${child('degree', node.degree)}]{${child('radicand', node.radicand)}}`
		case 'Logarithm': return `\\log_{${child('base', node.base)}}`
		case 'Accent': return `\\${node.name}{${child('value', [node.value])}}`
		case 'SubSup': return ''
	}
}

function renderScripts(node: Extract<InputValuePart, { type: 'SubSup' }>, child: (slot: Slot, group: ExpressionValue) => string, mark: (tex: string) => string) {
	const sub = node.subscript === undefined ? '' : `_{${mark(child('subscript', [node.subscript]))}}`
	const sup = node.superscript === undefined ? '' : `^{${mark(child('superscript', node.superscript))}}`
	return sub + sup
}
