import { describe, expect, it } from 'vitest'

import { createForce, createMoment, reverseLoad } from '@step-wise/engineering-mechanics'
import { extractValueTypeAdapters } from '@step-wise/value-types'

import { type FreeBodyDiagramInputValue, FreeBodyDiagramType, freeBodyDiagramEqualityAdapter, freeBodyDiagramInputValueAdapter, freeBodyDiagramValueTypes } from './index.ts'

describe('FreeBodyDiagram value type', () => {
	const diagram = [createForce({ position: [1, 2], angle: 0 }), createMoment({ position: [3, 4], clockwise: true })]

	it('round-trips the existing stored input format', () => {
		const stored: FreeBodyDiagramInputValue = {
			type: 'FreeBodyDiagram',
			value: [
				{ type: 'Force', position: [1, 2], angle: 0 },
				{ type: 'Moment', position: [3, 4], clockwise: true },
			],
		}
		expect(freeBodyDiagramInputValueAdapter.isInputValue(stored)).toBe(true)
		expect(freeBodyDiagramInputValueAdapter.toInputValue(diagram)).toEqual(stored)
		const restored = freeBodyDiagramInputValueAdapter.interpret(stored)
		expect(freeBodyDiagramInputValueAdapter.isDomainValue(restored)).toBe(true)
		expect(freeBodyDiagramInputValueAdapter.toInputValue(restored)).toEqual(stored)
	})

	it('rejects malformed input values and domain values', () => {
		expect(freeBodyDiagramInputValueAdapter.isInputValue({ type: FreeBodyDiagramType, value: [{}] })).toBe(false)
		expect(freeBodyDiagramInputValueAdapter.isDomainValue([{}])).toBe(false)
	})

	it('applies the free-body diagram defaults and accepts comparison overrides', () => {
		const reversed = diagram.map(reverseLoad)
		const options = { force: { direction: 'equal' } } as const
		expect(freeBodyDiagramEqualityAdapter.isOptions(options)).toBe(true)
		expect(freeBodyDiagramEqualityAdapter.areEqual(reversed, diagram, undefined)).toBe(true)
		expect(freeBodyDiagramEqualityAdapter.areEqual(reversed, diagram, options)).toBe(false)
	})

	it('exposes interpretation and equality through the exercise registry', () => {
		const adapters = extractValueTypeAdapters(freeBodyDiagramValueTypes)
		expect(adapters.inputValueAdapters[FreeBodyDiagramType]).toBe(freeBodyDiagramInputValueAdapter)
		expect(adapters.equalityAdapters[FreeBodyDiagramType]).toBe(freeBodyDiagramEqualityAdapter)
	})
})
