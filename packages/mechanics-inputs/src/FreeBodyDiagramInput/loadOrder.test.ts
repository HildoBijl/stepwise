import { expect, it } from 'vitest'

import { createForce, createMoment } from '@step-wise/engineering-mechanics'

import { areDiagramInputValuesEqual, normalizeLoads } from './loadOrder.ts'

it('normalizes load order while retaining duplicates and distinguishing changed loads', () => {
	const force = createForce({ position: [1, 2], angle: 0 })
	const moment = createMoment({ position: [0, 0], clockwise: true })
	const shiftedForce = createForce({ position: [2, 2], angle: 0 })
	const original = normalizeLoads([moment, force])
	expect(normalizeLoads([force, moment])).toEqual(original)
	expect(normalizeLoads([force, moment, force]).value).toHaveLength(3)
	expect(areDiagramInputValuesEqual(original, normalizeLoads([moment, shiftedForce]))).toBe(false)
})
