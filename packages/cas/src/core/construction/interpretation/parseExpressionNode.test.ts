import { describe, expect, test } from 'vitest'

import { areNodesEqual } from '../../operations/index.ts'

import { product, variable } from '../creation/index.ts'

import { parseExpressionNode } from './parseExpressionNode.ts'

describe('parseExpressionNode', () => {
	test('uses the numeric token grammar consistently', () => {
		expect(parseExpressionNode('12.5').subtype).toBe('Float')
		expect(() => parseExpressionNode('1.2.3')).toThrow()
	})

	test('applies variable interpretation settings', () => {
		expect(areNodesEqual(parseExpressionNode('xy'), product('x', 'y'), false)).toBe(true)
		expect(areNodesEqual(parseExpressionNode('xy', { allowMultiCharacterVariables: true }), variable('xy'), false)).toBe(true)
	})

	test.each(['(x+1', '(x+1]', '(2/3', 'x^(a', 'x^(sqrt(a)', 'x_(a', 'x_(a[)'])('rejects unmatched brackets in %s', source => {
		expect(() => parseExpressionNode(source)).toThrow(/missing (opening|closing) bracket/i)
	})
})
