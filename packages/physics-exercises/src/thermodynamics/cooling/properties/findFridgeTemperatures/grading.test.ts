import { expect, it } from 'vitest'

import { Quantity } from '@step-wise/physics-core'

import { gradeFridgeTemperature } from './grading.ts'

it('identifies temperature-side and temperature-difference mistakes', () => {
	const expected = new Quantity('280 K')
	const wrongDifference = new Quantity('290 K')
	const otherSide = new Quantity('320 K')
	const wrongOtherSide = new Quantity('310 K')
	const grade = (answer: Quantity) => gradeFridgeTemperature(answer, expected, wrongDifference, otherSide, wrongOtherSide)
	expect(grade(expected).correct).toBe(true)
	expect(grade(wrongDifference).note?.code).toBe('wrongTemperatureDifference')
	expect(grade(otherSide).note?.code).toBe('wrongTemperatureSide')
	expect(grade(wrongOtherSide).note?.code).toBe('wrongTemperatureSideAndDifference')
})
