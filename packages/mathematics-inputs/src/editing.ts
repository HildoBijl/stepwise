import { type InputValuePart, type ExpressionValue, type FractionInputValue, findClosingBracket, findEndOfExponent, findEndOfFactor, isEmptyExpressionValue, mergeAdjacentTextParts } from '@step-wise/math-input-value'

import { type MathConstructName, type ResolvedMathNotation, greekLetters } from './notation.ts'
import { type EditorState, type Position, type Slot, at, caretAt, endOf, getGroup, getStops, replaceRange, samePath, samePosition, selectedRange, slice } from './tree.ts'

export type MathFeatures = {
	divide: boolean, power: boolean, subscript: boolean, root: boolean, logarithms: boolean,
	trigonometry: boolean, accent: boolean, greek: boolean, letters: boolean, plusMinus: boolean,
	plus: boolean, minus: boolean, times: boolean, brackets: boolean, decimal: boolean, pi: boolean, eMath: boolean,
}
export const defaultMathFeatures: MathFeatures = {
	divide: true, power: true, subscript: true, root: true, logarithms: true,
	trigonometry: true, accent: true, greek: true, letters: true, plusMinus: true,
	plus: true, minus: true, times: true, brackets: true, decimal: false, pi: true, eMath: false,
}
export type EditOptions = { notation: ResolvedMathNotation, features: MathFeatures }
export const editableText = /^[\p{L}\p{N}.,+\-±*/^_()[\] ]+$/u
const greek = /\p{Script=Greek}/u
const scriptSlot = { '^': 'superscript', _: 'subscript' } as const
const textSlot = (position: Position) => ['subscript', 'value'].includes(position.path.at(-1)?.slot ?? '')

export function constructAllowed(name: MathConstructName, features: MathFeatures) {
	if (name === 'Root' || name === 'SquareRoot') return features.root
	if (name === 'Logarithm') return features.logarithms
	return features.accent
}

export function textAllowed(text: string, { notation, features }: EditOptions, insideCommand = false): boolean {
	for (const match of text.matchAll(/\p{L}+(?=\()/gu)) {
		const command = notation.command(match[0])
		if (!command) continue
		if (command.kind === 'construct' && !constructAllowed(command.name, features)) return false
		if (command.kind === 'function' && !(command.name === 'ln' ? features.logarithms : features.trigonometry)) return false
	}
	const letters = insideCommand ? text.replace(/\p{L}+(?=\()/gu, word => notation.command(word) ? '' : word) : text
	return (features.greek || !greek.test(features.pi ? letters.replaceAll('π', '') : letters)) &&
		(features.letters || !/\p{Script=Latin}/u.test(features.eMath ? letters.replace(/(?<!\p{L})e(?!\p{L})/gu, '') : letters)) &&
		(features.plusMinus || !text.includes('±')) && (features.plus || !text.includes('+')) &&
		(features.minus || !text.includes('-')) && (features.times || !text.includes('*')) &&
		(features.decimal || !/[.,]/.test(text))
}

const asCursor = (position: Position) => ({ part: position.part, cursor: position.offset })
const fromCursor = (position: Position, cursor: ReturnType<typeof asCursor>) => at(position.path, cursor.part, cursor.cursor)
const enter = (state: EditorState, position: Position, slot: Slot) => ({ ...state, selection: caretAt(at([...position.path, { part: position.part + 1, slot }])) })
const shell = (node: InputValuePart): ExpressionValue => ['', node, '']

function insertConstruct(state: EditorState, start: Position, end: Position, name: MathConstructName, alias: string): EditorState {
	const inner = slice(getGroup(state.draft, start.path), start, end)
	if (name === 'SquareRoot') return enter(replaceRange(state, start, end, shell({ type: name, alias, radicand: inner })), start, 'radicand')
	if (name === 'Root') return enter(replaceRange(state, start, end, shell({ type: name, alias, degree: [''], radicand: inner })), start, 'degree')
	if (name === 'Logarithm') return enter(replaceRange(state, start, end, ['', { type: name, alias, base: [''] }, ...inner, ')']), start, 'base')
	if (inner.some(part => typeof part !== 'string')) return state
	return enter(replaceRange(state, start, end, shell({ type: 'Accent', name, alias, value: inner.join('') })), start, 'value')
}

function insertFraction(state: EditorState, start: Position, end: Position): EditorState {
	const group = getGroup(state.draft, start.path)
	const collapsed = samePosition(start, end)
	const left = collapsed ? fromCursor(start, findEndOfFactor(group, asCursor(start), false)) : start
	const text = group[end.part] as string
	const right = collapsed && !/^[+±*/)]/.test(text.slice(end.offset))
		? fromCursor(end, findEndOfFactor(group, asCursor(end), true, true)) : end
	const numerator = slice(group, left, collapsed ? start : end)
	const denominator = collapsed ? slice(group, end, right) : ['']
	return enter(replaceRange(state, left, right, shell({ type: 'Fraction', alias: '/', numerator, denominator })), left, 'denominator')
}

function insertScript(state: EditorState, start: Position, end: Position, slot: 'subscript' | 'superscript'): EditorState {
	const group = getGroup(state.draft, start.path)
	const previous = group[start.part - 1]
	const canJoin = start.offset === 0 && typeof previous === 'object' && previous.type === 'SubSup'
	if (canJoin && previous[slot] !== undefined) return enter(state, at(start.path, start.part - 2), slot)
	const nextScript = group[start.part + 1]
	if (samePosition(start, end) && start.offset === (group[start.part] as string).length && typeof nextScript === 'object' && nextScript.type === 'SubSup') {
		if (nextScript[slot] !== undefined) return enter(state, start, slot)
		return enter(replaceRange(state, start, at(start.path, start.part + 2), shell({ ...nextScript, [slot]: slot === 'subscript' ? '' : [''] })), start, slot)
	}
	const capture = samePosition(start, end) && slot === 'superscript' && /^[\p{L}\p{N}(.\-]/u.test((group[end.part] as string).slice(end.offset))
		? fromCursor(end, findEndOfExponent(group, asCursor(end))) : end
	const inner = slice(group, start, capture)
	if (slot === 'subscript' && inner.some(part => typeof part !== 'string')) return state
	const node = { ...(canJoin ? previous : { type: 'SubSup' as const }), [slot]: slot === 'subscript' ? inner.join('') : inner }
	const atBase = canJoin ? at(start.path, start.part - 2, (group[start.part - 2] as string).length) : start
	return enter(replaceRange(state, atBase, capture, shell(node)), atBase, slot)
}

function fractionContext(draft: ExpressionValue, position: Position) {
	const step = position.path.at(-1)
	if (step?.slot !== 'numerator' && step?.slot !== 'denominator') return undefined
	const parent = position.path.slice(0, -1)
	const outer = getGroup(draft, parent)
	const node = outer[step.part] as FractionInputValue
	const before = at(parent, step.part - 1, (outer[step.part - 1] as string).length)
	const after = at(parent, step.part + 1)
	return { slot: step.slot, outer, node, before, after }
}

function mergeIntoFraction(state: EditorState, position: Position, backwards: boolean): EditorState | undefined {
	const fraction = fractionContext(state.draft, position)
	const slot = backwards ? 'numerator' : 'denominator'
	if (!fraction || fraction.slot !== slot) return undefined
	const { outer, node, before, after } = fraction
	const inside = backwards ? at(position.path) : endOf(node.denominator, position.path)
	if (!samePosition(position, inside)) return undefined

	const edge = backwards ? before : after
	const boundary = fromCursor(edge, findEndOfFactor(outer, asCursor(edge), !backwards, true))
	const pulledIn = backwards ? slice(outer, boundary, before) : slice(outer, after, boundary)
	if (isEmptyExpressionValue(pulledIn)) return undefined
	const contents = backwards ? [...pulledIn, ...node.numerator] : [...node.denominator, ...pulledIn]
	const start = backwards ? boundary : before
	const next = replaceRange(state, start, backwards ? after : boundary, shell({ ...node, [slot]: mergeAdjacentTextParts(contents) }))
	const insidePath = [...start.path, { part: start.part + 1, slot }] as const
	return { ...next, selection: caretAt(endOf(backwards ? pulledIn : node.denominator, insidePath)) }
}

function splitFraction(state: EditorState, position: Position): EditorState | undefined {
	const fraction = fractionContext(state.draft, position)
	if (!fraction) return undefined
	const { slot, outer, node, before, after } = fraction
	const group = node[slot]
	if (slot === 'numerator') {
		const prefix = slice(group, undefined, position)
		if (isEmptyExpressionValue(prefix)) return undefined
		const rest = slice(group, position)
		const movedPrefix = mergeAdjacentTextParts([...slice(outer, undefined, before), ...prefix])
		const next = replaceRange(state, before, after, [...prefix, { ...node, numerator: rest }, ''])
		return enter(next, endOf(movedPrefix, before.path), slot)
	}
	const suffix = slice(group, position)
	if (isEmptyExpressionValue(suffix)) return undefined
	const next = replaceRange(state, before, after, shell({ ...node, denominator: slice(group, undefined, position) }))
	const edge = next.selection.focus
	return { ...replaceRange(next, edge, edge, suffix), selection: next.selection }
}

function deleteAtCaret(state: EditorState, backwards: boolean): EditorState {
	const position = state.selection.focus
	const group = getGroup(state.draft, position.path)
	const text = group[position.part] as string
	const neighbor = group[position.part + (backwards ? -1 : 1)]
	if (backwards && text[position.offset - 1] === '(' && text[position.offset] === ')') {
		return replaceRange(state, { ...position, offset: position.offset - 1 }, { ...position, offset: position.offset + 1 }, [''])
	}
	if ((backwards ? position.offset > 0 : position.offset < text.length)) {
		const from = backwards ? position.offset - (Array.from(text.slice(0, position.offset)).at(-1)?.length ?? 1) : position.offset
		const to = backwards ? position.offset : position.offset + (Array.from(text.slice(position.offset))[0]?.length ?? 1)
		return replaceRange(state, at(position.path, position.part, from), at(position.path, position.part, to), [''])
	}
	const merged = mergeIntoFraction(state, position, backwards)
	if (merged) return merged
	if (typeof neighbor === 'object' && neighbor.type === 'Fraction') {
		const slot = backwards ? 'denominator' : 'numerator'
		const path = [...position.path, { part: position.part + (backwards ? -1 : 1), slot }] as const
		const inside = backwards ? endOf(neighbor.denominator, path) : at(path)
		const merged = mergeIntoFraction(state, inside, !backwards)
		if (merged) return merged
	}
	const parent = position.path.slice(0, -1)
	const step = position.path.at(-1)
	if (step) {
		const outer = getGroup(state.draft, parent)
		const node = outer[step.part]
		const atStart = position.part === 0 && position.offset === 0
		const atEnd = samePosition(position, endOf(group, position.path))
		if (typeof node !== 'string' && node.type === 'Fraction' &&
			(backwards && step.slot === 'denominator' && atStart || !backwards && step.slot === 'numerator' && atEnd)) {
			const start = at(parent, step.part - 1, (outer[step.part - 1] as string).length)
			const numerator = replaceRange(state, start, at(parent, step.part + 1), node.numerator)
			const join = numerator.selection.focus
			return { ...replaceRange(numerator, join, join, node.denominator), selection: numerator.selection }
		}
	}
	if (backwards && step && position.part === 0 && position.offset === 0 && !text && group.length === 1) {
		const outer = getGroup(state.draft, parent)
		const node = outer[step.part]
		if (typeof node !== 'string') {
			const start = at(parent, step.part - 1, (outer[step.part - 1] as string).length)
			const end = at(parent, step.part + 1)
			if (node.type === 'SubSup') {
				const { subscript, superscript } = node
				const remaining = step.slot === 'subscript' ? superscript && { type: node.type, superscript } : subscript !== undefined && { type: node.type, subscript }
				return replaceRange(state, start, end, remaining ? shell(remaining) : [''])
			}
			if (node.type === 'Fraction') return replaceRange(state, start, end, step.slot === 'denominator' ? node.numerator : node.denominator)
			if (node.type === 'Root' && step.slot === 'degree' && node.radicand.some(Boolean)) return replaceRange(state, start, end, node.radicand)
			const alias = node.alias ?? ({ SquareRoot: 'sqrt(', Root: 'root(', Logarithm: 'log(', Accent: `${node.type === 'Accent' ? node.name : ''}(` })[node.type]
			const after = node.type === 'Logarithm' && (outer[end.part] as string).startsWith(')') ? { ...end, offset: 1 } : end
			return replaceRange(state, start, after, [alias.slice(0, -1)])
		}
	}
	if (neighbor === undefined && !step) return state
	return moveHorizontally(state, backwards, false)
}

function fractionExit(draft: ExpressionValue, position: Position, left: boolean): Position | undefined {
	const step = position.path.at(-1)
	if (left && step?.slot === 'denominator' && position.part === 0 && position.offset === 0) {
		const parent = position.path.slice(0, -1)
		const preceding = getGroup(draft, parent)[step.part - 1] as string
		return at(parent, step.part - 1, preceding.length)
	}
	if (!left && step?.slot === 'numerator' && samePosition(position, endOf(getGroup(draft, position.path), position.path))) {
		return at(position.path.slice(0, -1), step.part + 1)
	}
	return undefined
}

export function moveHorizontally(state: EditorState, left: boolean, extend: boolean): EditorState {
	const { anchor, focus } = state.selection
	const stops = getStops(state.draft)
	const index = stops.findIndex(stop => samePosition(stop, focus))
	const anchorIndex = stops.findIndex(stop => samePosition(stop, anchor))
	if (extend) {
		// Only enter slots on the way back to the anchor. Other constructs have one stop on each side.
		const onAnchorPath = (stop: Position) => samePath(stop.path, anchor.path.slice(0, stop.path.length))
		// A pointer selection can end inside a different slot. Continue at its visible selection boundary.
		const edge = onAnchorPath(focus) ? focus : selectedRange(state.draft, state.selection)[index < anchorIndex ? 0 : 1]
		const direction = left ? -1 : 1
		for (let next = stops.findIndex(stop => samePosition(stop, edge)) + direction; stops[next]; next += direction) {
			if (onAnchorPath(stops[next])) return { ...state, selection: { anchor, focus: stops[next] } }
		}
		return state
	}
	const target = anchorIndex !== index
		? stops[(left ? Math.min : Math.max)(index, anchorIndex)]
		: fractionExit(state.draft, focus, left) ?? stops[Math.max(0, Math.min(stops.length - 1, index + (left ? -1 : 1)))]
	if (!target || samePosition(target, focus) && anchorIndex === index) return state
	return { ...state, selection: caretAt(target) }
}

export function editExpression(state: EditorState, key: string, options: EditOptions, extend = false): EditorState {
	const { features, notation } = options
	if (key === 'MathPi' && !features.pi || key === 'Euler' && !features.eMath) return state
	if (key === 'MathPi') key = 'π'
	if (key === 'Euler') key = 'e'
	if (key === ',') key = '.'
	const { anchor, focus } = state.selection
	if (key === 'ArrowLeft' || key === 'ArrowRight') return moveHorizontally(state, key === 'ArrowLeft', extend)
	if (key === 'Home' || key === 'End') {
		const group = getGroup(state.draft, focus.path)
		const position = key === 'Home' ? at(focus.path) : endOf(group, focus.path)
		const parent = focus.path.slice(0, -1)
		const target = samePosition(position, focus) && focus.path.length
			? (key === 'Home' ? at(parent) : endOf(getGroup(state.draft, parent), parent))
			: position
		if (samePosition(focus, target) && (extend || samePosition(anchor, focus))) return state
		return { ...state, selection: extend ? { anchor, focus: target } : caretAt(target) }
	}
	const [start, end] = selectedRange(state.draft, state.selection)
	const collapsed = samePosition(start, end)
	if (key === 'Backspace' || key === 'Delete') return collapsed ? deleteAtCaret(state, key === 'Backspace') : replaceRange(state, start, end, [''])
	const group = getGroup(state.draft, start.path)
	const before = (group[start.part] as string).slice(0, start.offset)
	const after = (group[end.part] as string).slice(end.offset)
	if (key === ' ') {
		if (!focus.path.length) return state
		const split = collapsed ? splitFraction(state, focus) : undefined
		if (split) return split
		const step = focus.path.at(-1)!
		return { ...state, selection: caretAt(at(focus.path.slice(0, -1), step.part + 1)) }
	}
	if (collapsed && key === ')' && after.startsWith(')')) return { ...state, selection: caretAt({ ...start, offset: start.offset + 1 }) }
	if (collapsed && key === ')' && !after && focus.path.length && (!before.includes('(') || before.endsWith(')'))) {
		const step = focus.path.at(-1)!
		return { ...state, selection: caretAt(at(focus.path.slice(0, -1), step.part + 1)) }
	}
	if (textSlot(start)) return /^[\p{L}\p{N}.+\-]$/u.test(key) && textAllowed(key, options) ? replaceRange(state, start, end, [key]) : state
	if (key === '/') return features.divide ? insertFraction(state, start, end) : state
	if (key === '^' || key === '_') return features[key === '^' ? 'power' : 'subscript'] ? insertScript(state, start, end, scriptSlot[key]) : state
	if (key === '(' || /^\p{L}+\($/u.test(key)) {
		const match = key === '(' ? before.match(/\p{L}+$/u)?.[0] : key.slice(0, -1)
		const command = match ? notation.command(match) : undefined
		if (command?.kind === 'construct') {
			if (!constructAllowed(command.name, features)) return state
			const commandStart = key === '(' ? { ...start, offset: start.offset - match!.length } : start
			const closing = collapsed ? findClosingBracket(group, asCursor(end)) : asCursor(end)
			const hasClosing = collapsed && typeof group[closing.part] === 'string' && (group[closing.part] as string)[closing.cursor] === ')'
			const content = collapsed && hasClosing ? slice(group, end, fromCursor(end, closing)) : slice(group, start, end)
			const inserted = replaceRange(state, commandStart, hasClosing ? fromCursor(end, { ...closing, cursor: closing.cursor + 1 }) : end, [''])
			const replacement = inserted.selection.focus
			const withContent = replaceRange(inserted, replacement, replacement, content)
			return insertConstruct(withContent, replacement, withContent.selection.focus, command.name, `${match}(`)
		}
		const typed = key === '(' ? `${match ?? ''}(` : key
		if (!command && !features.brackets) return state
		if (!textAllowed(typed, options, true)) return state
		if (command?.kind === 'function' || key === '(') {
			const inner = slice(group, start, end)
			const prefix = replaceRange(state, start, end, [key])
			return { ...replaceRange(state, start, end, mergeAdjacentTextParts([key, ...inner, ')'])), selection: prefix.selection }
		}
	}
	if (!features.brackets && /^[()[\]]$/.test(key)) return state
	if (key.length !== 1 || !editableText.test(key) || !textAllowed(key, options)) return state
	if ((features.greek || features.plusMinus) && /\p{L}/u.test(key)) {
		const word = `${before}${key}`.match(/\p{L}+$/u)?.[0]
		if (word === 'pm' && features.plusMinus) return replaceRange(state, { ...start, offset: start.offset - 1 }, end, ['±'])
		if (word && features.greek && Object.hasOwn(greekLetters, word)) {
			return replaceRange(state, { ...start, offset: start.offset - word.length + 1 }, end, [greekLetters[word as keyof typeof greekLetters]])
		}
	}
	return replaceRange(state, start, end, [key])
}
