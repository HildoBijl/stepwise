import { describe, expect, it } from 'vitest'

import { createForce } from '@step-wise/engineering-mechanics'

import { gradeTwoForceSupport } from './grading.ts'

describe('gradeTwoForceSupport', () => {
	const horizontal = createForce({ position: [0, 0], angle: 0 })
	const vertical = createForce({ position: [0, 0], angle: Math.PI / 2 })
	const diagonal = createForce({ position: [0, 0], angle: Math.PI / 4 })
	const expected = [horizontal, vertical]

	it('advises perpendicular reaction forces without rejecting independent forces', () => {
		expect(gradeTwoForceSupport([horizontal, diagonal], expected)).toMatchObject({ correct: true, note: { code: 'nonPerpendicularReactionForces' } })
		expect(gradeTwoForceSupport(expected, expected)).toMatchObject({ correct: true })
	})

	it('rejects parallel reaction forces', () => {
		expect(gradeTwoForceSupport([horizontal, horizontal], expected)).toMatchObject({ correct: false, note: { code: 'parallelForces' } })
	})
})
