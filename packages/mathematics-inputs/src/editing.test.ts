import { describe, expect, it } from 'vitest'

import { copyExpression, pasteExpression } from './clipboard.ts'
import { editExpression } from './editing.ts'
import { resolveMathFeatures } from './features.ts'
import { resolveMathNotation } from './notation.ts'
import { renderMath } from './renderMath.ts'
import { type EditorState, at, caretAt, endOf, getStops } from './tree.ts'

const notation = resolveMathNotation({
	textFunctions: { tan: { preferred: 'tg', aliases: ['tangens'] } },
	constructs: { Root: ['wortel', 'wurzel'] },
})
const options = { notation, features: resolveMathFeatures() }
const empty: EditorState = { draft: [''], selection: caretAt(at([])) }
const selectAll = (state: EditorState) => ({ ...state, selection: { anchor: at([]), focus: endOf(state.draft) } })
const type = (text: string, initial = empty) => Array.from(text).reduce((state, key) => editExpression(state, key, options), initial)

describe('Expression editing', () => {
	it('replaces pm with plus/minus independently of Greek shortcuts', () => {
		const before = type('2p')
		const enabled = { ...options, features: resolveMathFeatures('full', { plusMinus: true }) }
		const disabled = options
		expect(editExpression(before, 'm', enabled)).toEqual({ draft: ['2±'], selection: caretAt(at([], 0, 2)) })
		expect(editExpression(before, 'm', disabled).draft).toEqual(['2pm'])
		expect(type('apm').draft).toEqual(['apm'])
	})

	it('enables pi on its own and includes it when Greek is enabled', () => {
		const pi = (features: typeof options.features) => editExpression(type('p'), 'i', { notation, features }).draft
		const alpha = (features: typeof options.features) => editExpression(type('alph'), 'a', { notation, features }).draft
		const basic = resolveMathFeatures('basic')
		const piOnly = resolveMathFeatures('basic', { pi: true })
		const greek = resolveMathFeatures('basic', { greek: true, pi: false })
		expect([pi(basic), alpha(basic)]).toEqual([['pi'], ['alpha']])
		expect([pi(piOnly), alpha(piOnly)]).toEqual([['π'], ['alpha']])
		expect([pi(greek), alpha(greek)]).toEqual([['π'], ['α']])
	})

	it('allows enabled function calls with the abc tab and grouping brackets off', () => {
		const settings = { notation, features: resolveMathFeatures('basic', { roots: true, logarithms: true, trigonometry: true }) }
		expect(editExpression(type('sqrt'), '(', settings).draft[1]).toMatchObject({ type: 'SquareRoot' })
		expect(editExpression(type('sin'), '(', settings).draft).toEqual(['sin()'])
		expect(editExpression(empty, '(', settings)).toBe(empty)
		expect(pasteExpression(empty, '(2+3)', settings)).toBeUndefined()
		expect(pasteExpression(empty, 'sin((2))', settings)).toBeUndefined()
		expect(pasteExpression(empty, 'sin(2)', settings)?.draft).toEqual(['sin(2)'])
		expect(pasteExpression(empty, 'log[2](3)', settings)?.draft[1]).toMatchObject({ type: 'Logarithm', base: ['2'] })
	})

	it('starts the base-10 logarithm in its argument and the indexed logarithm in its base', () => {
		const base10 = editExpression(empty, 'Log10', options)
		expect(type('3', base10).draft).toEqual(['', { type: 'Logarithm', alias: 'log(', base: ['10'] }, '3)'])
		const indexed = editExpression(empty, 'log(', options)
		expect(type('3', indexed).draft).toEqual(['', { type: 'Logarithm', alias: 'log(', base: ['3'] }, ')'])
		expect(type('ln(').draft).toEqual(['ln()'])
	})

	it.each([
		['/', '2/3'], ['^', '2^3'], ['_', 'x_1'], ['*', '2*3'], ['.', '2.3'], ['±', '2±3'], ['sin(', 'sin(2)'], ['Log10', 'log(2)'],
	])('restricts %s on typing and paste in the basic preset', (key, pasted) => {
		const basic = { notation, features: resolveMathFeatures('basic') }
		expect(editExpression(empty, key, basic)).toBe(empty)
		expect(pasteExpression(empty, pasted, basic)).toBeUndefined()
	})

	it('captures both factors without swallowing the next term', () => {
		const state = type('23+5')
		const fraction = editExpression({ ...state, selection: caretAt(at([], 0, 1)) }, '/', options)
		expect(fraction.draft).toEqual(['', { type: 'Fraction', alias: '/', numerator: ['2'], denominator: ['3'] }, '+5'])
		expect(fraction.selection.focus).toEqual(at([{ part: 1, slot: 'denominator' }]))
	})

	it('exits the fraction to the left from the denominator and to the right from the numerator', () => {
		const { draft } = pasteExpression(empty, '1+(23)/(45)+6', options)!
		const denominatorStart = at([{ part: 1, slot: 'denominator' }])
		const numeratorEnd = at([{ part: 1, slot: 'numerator' }], 0, 2)
		expect(editExpression({ draft, selection: caretAt(denominatorStart) }, 'ArrowLeft', options).selection.focus).toEqual(at([], 0, 2))
		expect(editExpression({ draft, selection: caretAt(numeratorEnd) }, 'ArrowRight', options).selection.focus).toEqual(at([], 2))
	})

	it.each(['2+(3+4)/5+6', '2+sqrt(3+4)+6'])('selects and deselects the construct in %s in one step', source => {
		const { draft } = pasteExpression(empty, source, options)!
		const before = at([], 0, 2)
		const after = at([], 2)
		for (const [anchor, across, forward, backward] of [
			[before, after, 'ArrowRight', 'ArrowLeft'],
			[after, before, 'ArrowLeft', 'ArrowRight'],
		] as const) {
			const selected = editExpression({ draft, selection: caretAt(anchor) }, forward, options, true)
			expect(selected.selection).toEqual({ anchor, focus: across })
			expect(editExpression(selected, backward, options, true).selection).toEqual(caretAt(anchor))
		}
	})

	it('retraces a selection that starts inside the numerator and extends past either side', () => {
		const { draft } = pasteExpression(empty, '2+(3+4)/5+6', options)!
		const path = [{ part: 1, slot: 'numerator' }] as const
		const anchor = at(path, 0, 2)
		for (const [forward, backward, stops] of [
			['ArrowLeft', 'ArrowRight', [at(path, 0, 1), at(path), at([], 0, 2), at([], 0, 1)]],
			['ArrowRight', 'ArrowLeft', [at(path, 0, 3), at([], 2), at([], 2, 1)]],
		] as const) {
			let state = { draft, selection: caretAt(anchor) }
			for (const focus of stops) {
				state = editExpression(state, forward, options, true)
				expect(state.selection).toEqual({ anchor, focus })
			}
			for (const focus of [anchor, ...stops.slice(0, -1)].reverse()) {
				state = editExpression(state, backward, options, true)
				expect(state.selection).toEqual({ anchor, focus })
			}
		}
	})

	it.each([
		{ source: '1+2+(3)/(4)', slot: 'numerator', key: 'Backspace', offset: 0, moved: '2+3', atJoin: 2 },
		{ source: '(3)/(4)+5+6', slot: 'denominator', key: 'Delete', offset: 1, moved: '4+5', atJoin: 1 },
	] as const)('merges the neighboring term into the $slot and splits it out with Space', ({ source, slot, key, offset, moved, atJoin }) => {
		const { draft } = pasteExpression(empty, source, options)!
		const path = [{ part: 1, slot }]
		const state = { draft, selection: caretAt(at(path, 0, offset)) }
		const merged = editExpression(state, key, options)
		expect(merged.draft[1]).toMatchObject({ [slot]: [moved] })
		expect(merged.selection.focus).toEqual(at(path, 0, atJoin))
		expect(editExpression(merged, ' ', options).draft).toEqual(draft)
	})

	it.each([
		{ source: 'x 2/3', part: 0, offset: 1, key: 'Delete', slot: 'numerator', moved: 'x2' },
		{ source: '2/3 x', part: 2, offset: 0, key: 'Backspace', slot: 'denominator', moved: '3x' },
	] as const)('pulls the neighboring factor into the $slot from outside the fraction', ({ source, part, offset, key, slot, moved }) => {
		const { draft } = pasteExpression(empty, source, options)!
		const merged = editExpression({ draft, selection: caretAt(at([], part, offset)) }, key, options)
		expect(merged.draft).toEqual(['', { type: 'Fraction', alias: '/', numerator: ['2'], denominator: ['3'], [slot]: [moved] }, ''])
		expect(merged.selection.focus).toEqual(at([{ part: 1, slot }], 0, 1))
	})

	it.each([
		{ key: 'End', offsets: [2, 2, 2], parts: [0, 2, 2] },
		{ key: 'Home', offsets: [0, 0, 0], parts: [0, 0, 0] },
	])('moves $key through each nested level in turn', ({ key, offsets, parts }) => {
		const { draft } = pasteExpression(empty, '(sqrt(2x)+3)/(4)+5', options)!
		const path = [{ part: 1, slot: 'numerator' }, { part: 1, slot: 'radicand' }] as const
		let state = { draft, selection: caretAt(at(path, 0, 1)) }
		for (const [index, offset] of offsets.entries()) {
			state = editExpression(state, key, options)
			expect(state.selection.focus).toEqual(at(path.slice(0, 2 - index), parts[index], offset))
		}
	})

	it('returns to the typed spelling on Backspace', () => {
		const root = type('wortel(')
		expect(root.draft[1]).toMatchObject({ type: 'Root', alias: 'wortel(' })
		expect(editExpression(editExpression(root, 'Backspace', options), 'Backspace', options).draft).toEqual(['worte'])
	})

	it('can traverse adjacent powers in both directions without repeating a stop', () => {
		const state = pasteExpression(empty, '-1024x^10-2560x^9-512x^8', options)!
		const stops = getStops(state.draft)
		let current = { ...state, selection: caretAt(stops[0]) }
		for (const stop of stops.slice(1)) {
			current = editExpression(current, 'ArrowRight', options)
			expect(current.selection.focus).toEqual(stop)
		}
		for (const stop of stops.slice(0, -1).reverse()) {
			current = editExpression(current, 'ArrowLeft', options)
			expect(current.selection.focus).toEqual(stop)
		}
	})

	it('copies the complete fraction when the selection crosses slots', () => {
		const { draft } = pasteExpression(empty, '1+(2)/(3)+4', options)!
		const selection = { anchor: at([{ part: 1, slot: 'numerator' }]), focus: at([{ part: 1, slot: 'denominator' }], 0, 1) }
		expect(copyExpression({ draft, selection }, options)).toBe('2/3')
		expect(editExpression({ draft, selection }, 'Delete', options).draft).toEqual(['1++4'])
	})

	it('undoes a fraction split when Backspace is pressed at the denominator start', () => {
		const state = type('23+5')
		const fraction = editExpression({ ...state, selection: caretAt(at([], 0, 1)) }, '/', options)
		const merged = editExpression(fraction, 'Backspace', options)
		expect(merged.draft).toEqual(state.draft)
		expect(merged.selection.focus).toEqual(at([], 0, 1))
	})

	it('preserves unmatched brackets inside a copied structured part', () => {
		const parsed = pasteExpression(empty, '2/(cooos\\()', options)!
		const copied = copyExpression(selectAll(parsed), options)
		expect(pasteExpression(empty, copied, options)?.draft).toEqual(parsed.draft)
	})

	it('keeps unmatched brackets outside the fraction when an operand also has an unmatched bracket', () => {
		const parsed = pasteExpression(empty, '(2/(x\\))', options)!
		expect(parsed.draft).toEqual(['(', { type: 'Fraction', alias: '/', numerator: ['2'], denominator: ['x)'] }, ''])
		const copied = copyExpression(selectAll(parsed), options)
		expect(pasteExpression(empty, copied, options)?.draft).toEqual(parsed.draft)
	})

	it('accepts whitespace after a script marker', () => {
		expect(pasteExpression(empty, '2/3 ^ 2', options)?.draft).toEqual(pasteExpression(empty, '2/3 ^2', options)?.draft)
	})

	it('preserves a named construct that follows implicit multiplication', () => {
		const root = editExpression(type('x'), 'sqrt(', options)
		const state = type('3', root)
		expect(pasteExpression(empty, copyExpression(selectAll(state), options), options)?.draft).toEqual(state.draft)
	})

	it.each(['x^(sqrt(y))', 'x^(sqrt(y)', 'x^(a', 'root[3](x_(n)^(2))', '□/3', '2/', '/3', '(2/3)/(4/5)', '2/3 ^(2)', 'log[2](x)+hat(v)+dot(m)'])('round-trips %s through plain text', source => {
		const features = resolveMathFeatures('full', { accents: true })
		const settings = { ...options, features }
		const parsed = pasteExpression(empty, source, settings)!
		const copied = copyExpression(selectAll(parsed), settings)
		expect(pasteExpression(empty, copied, settings)?.draft).toEqual(parsed.draft)
	})

	it('keeps the equation separator outside adjacent fraction edits', () => {
		const settings = { ...options, allowEquals: true }
		const draft = ['x=2']
		const fraction = editExpression({ draft, selection: caretAt(at([], 0, 1)) }, '/', settings)
		expect(fraction.draft).toEqual(['', { type: 'Fraction', alias: '/', numerator: ['x'], denominator: [''] }, '=2'])
		expect(editExpression(fraction, 'Delete', settings).draft).toEqual(fraction.draft)
		expect(editExpression(empty, '=', options)).toBe(empty)
		expect(pasteExpression(empty, 'x=2', options)).toBeUndefined()
	})

	it.each([
		{ source: '2 / 3', copied: '2/3', outside: ['', ''], numerator: '2', denominator: '3' },
		{ source: '2/3x', copied: '2/3x', outside: ['', ''], numerator: '2', denominator: '3x' },
		{ source: '2/3 x', copied: '2/3 x', outside: ['', 'x'], numerator: '2', denominator: '3' },
		{ source: 'x 2/3', copied: 'x 2/3', outside: ['x', ''], numerator: '2', denominator: '3' },
		{ source: '(2/3)', copied: '(2/3)', outside: ['(', ')'], numerator: '2', denominator: '3' },
		{ source: '(2/3', copied: '(2/3', outside: ['(', ''], numerator: '2', denominator: '3' },
		{ source: '(x+1)/3', copied: '(x+1)/3', outside: ['', ''], numerator: 'x+1', denominator: '3' },
		{ source: '2/sin(x)', copied: '2/sin(x)', outside: ['', ''], numerator: '2', denominator: 'sin(x)' },
		{ source: 's(x)/2', copied: 's(x)/2', outside: ['', ''], numerator: 's(x)', denominator: '2' },
	])('copies $source as $copied with only the intended operands', ({ source, copied, outside, numerator, denominator }) => {
		const parsed = pasteExpression(empty, source, options)!
		expect(parsed.draft).toEqual([outside[0], { type: 'Fraction', alias: '/', numerator: [numerator], denominator: [denominator] }, outside[1]])
		expect(copyExpression(selectAll(parsed), options)).toBe(copied)
	})

	it('serializes localized functions canonically and respects permissions', () => {
		const state = pasteExpression(empty, '2*tg(x)/cos(x)', options)!
		expect(copyExpression(selectAll(state), options)).toContain('tan(x)')
		expect(copyExpression(selectAll(state), options)).not.toContain('tg(x)')
		const restricted = { ...options, features: resolveMathFeatures('full', { trigonometry: false, roots: false }) }
		expect(pasteExpression(empty, 'tg(x)', restricted)).toBeUndefined()
		expect(pasteExpression(empty, 'wortel(x)', restricted)).toBeUndefined()
	})

	it('recognizes canonical construct syntax on paste and localized shortcuts when typing', () => {
		expect(pasteExpression(empty, 'wortel(x)', options)?.draft).toEqual(['wortel(x)'])
		expect(pasteExpression(empty, 'root(x)', options)?.draft[1]).toMatchObject({ type: 'Root' })
		expect(type('wortel(').draft[1]).toMatchObject({ type: 'Root' })
	})

	it('rejects aliases that would resolve to different commands', () => {
		expect(() => resolveMathNotation({ textFunctions: { tan: { aliases: ['sin'] } } })).toThrow(/Ambiguous/)
		expect(() => resolveMathNotation({ constructs: { Root: ['sqrt'] } })).toThrow(/Ambiguous/)
	})

	it('emits measurable marker attributes and escapes pasted markup as text', () => {
		const state = pasteExpression(empty, 'x^9+sqrt(2/3)', options)!
		const { html, markers } = renderMath(state.draft, () => false)
		expect(html).not.toContain('katex-error')
		expect(html).toContain('data-math-marker="0"')
		expect(markers.filter(marker => marker.showStart || marker.showEnd).length).toBeGreaterThan(7)
		expect(pasteExpression(empty, '<b>x</b>', options)).toBeUndefined()
	})

	it('scales complete brackets nested inside an unfinished expression', () => {
		const { html, markers } = renderMath([
			'(', { type: 'Logarithm', base: ['2'] },
			'[', { type: 'Fraction', numerator: ['2'], denominator: ['3'] }, '])',
		], () => false)
		expect(html).not.toContain('katex-error')
		expect(markers.filter(marker => marker.closingMarker !== undefined)).toHaveLength(2)
	})

	it.each(['+', '-', '*', '±'])('keeps binary spacing around a trailing %s', operator => {
		const html = (text: string) => renderMath([text], () => false).html.split('class="katex-html"')[1]
		const spacing = (text: string) => html(text).match(/margin-right:0\.2222em/g)?.length
		expect(spacing(`2${operator}`)).toBe(2)
		expect(spacing(`2${operator}3`)).toBe(2)
		expect(spacing(`(2${operator})`)).toBe(2)
		expect(spacing(`${operator}2`)).toBeUndefined()
	})
})
