import { expect, it } from 'vitest'

import { parseExpressionInputValue } from '@step-wise/math-input-value'

import { type Geometry, verticalPosition } from './editorGeometry.ts'
import { type Position, at } from './tree.ts'

it('moves to the closest horizontal stop in the other fraction row', () => {
	const { value } = parseExpressionInputValue('2/34')
	const numerator = [{ part: 1, slot: 'numerator' }] as const
	const denominator = [{ part: 1, slot: 'denominator' }] as const
	const first = at(numerator, 0, 1)
	const second = at(denominator, 0, 2)
	const outside = at([])
	const add = (position: Position, x: number, y: number): Geometry['carets'][number] => ({ position, rect: { x, y, width: 0, height: 6 } })
	const carets = [
		add(outside, 20, 13),
		add(first, 20, 2),
		add(at(numerator, 0, 2), 34, 2),
		add(at(denominator, 0, 1), 10, 24),
		add(second, 22, 24),
		add(at([...denominator, { part: 1, slot: 'superscript' }]), 9, 8),
	]
	expect(verticalPosition(value, carets, first, false)).toEqual(second)
	expect(verticalPosition(value, carets, second, true)).toEqual(first)
	expect(verticalPosition(value, carets, first, true)).toBeUndefined()
	expect(verticalPosition(value, carets, outside, false)).toEqual(second)
})

it('moves directly to the numerator from the start of a superscript in the denominator', () => {
	const { value } = parseExpressionInputValue('1/(2^3)')
	const numerator = at([{ part: 1, slot: 'numerator' }])
	const row = [{ part: 1, slot: 'denominator' }] as const
	const base = at(row, 0, 1)
	const script = at([...row, { part: 1, slot: 'superscript' }])
	const carets: Geometry['carets'] = [
		{ position: numerator, rect: { x: 25, y: 0, width: 0, height: 6 } },
		{ position: base, rect: { x: 20, y: 25, width: 0, height: 6 }, bracketScope: 1 },
		{ position: script, rect: { x: 20, y: 18, width: 0, height: 6 }, bracketScope: 1 },
	]
	expect(verticalPosition(value, carets, base, true)).toEqual(numerator)
})

it.each(['radicand', 'denominator'] as const)('enters a nested %s and returns to the outer fraction', slot => {
	const { value } = parseExpressionInputValue(slot === 'radicand' ? '(sqrt(123))/4' : '(1/234)/5')
	const numerator = [{ part: 1, slot: 'numerator' }] as const
	const denominator = at([{ part: 1, slot: 'denominator' }])
	const nested = at([...numerator, { part: 1, slot }], 0, 3)
	const carets: Geometry['carets'] = [
		{ position: at(numerator), rect: { x: 2, y: 12, width: 0, height: 6 } },
		{ position: at(numerator, 2), rect: { x: 40, y: 12, width: 0, height: 6 } },
		{ position: nested, rect: { x: 20, y: 14, width: 0, height: 6 } },
		{ position: denominator, rect: { x: 19, y: 24, width: 0, height: 6 } },
	]
	if (slot === 'denominator') carets.push({ position: at([...numerator, { part: 1, slot: 'numerator' }]), rect: { x: 20, y: 2, width: 0, height: 6 } })
	expect(verticalPosition(value, carets, denominator, true)).toEqual(nested)
	expect(verticalPosition(value, carets, nested, false)).toEqual(denominator)
})

it.each([
	{ up: true, sourceSlot: 'denominator', targetSlot: 'numerator' },
	{ up: false, sourceSlot: 'numerator', targetSlot: 'denominator' },
] as const)('enters the nested $sourceSlot when approaching from the outer $sourceSlot', ({ up, sourceSlot, targetSlot }) => {
	const { value } = parseExpressionInputValue(up ? '(1/234)/56' : '12/(3/45)')
	const row = [{ part: 1, slot: targetSlot }] as const
	const start = at([{ part: 1, slot: sourceSlot }], 0, 1)
	const facing = [...row, { part: 1, slot: sourceSlot }] as const
	const expected = at(facing, 0, 2)
	const add = (position: Position, x: number, y: number): Geometry['carets'][number] => ({ position, rect: { x, y, width: 0, height: 6 } })
	const carets = [
		add(start, 20, up ? 30 : 0),
		add(at(row), 22, 15),
		add(at([...row, { part: 1, slot: targetSlot }]), 20, up ? 0 : 30),
		add(at(facing, 0, 1), 12, 15),
		add(expected, 17, 15),
		add(at(facing, 0, 3), 27, 15),
	]
	expect(verticalPosition(value, carets, start, up)).toEqual(expected)
	expect(verticalPosition(value, carets, expected, !up)).toEqual(start)
})
