import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Exercise } from '@step-wise/exercise-definition'

import { selectRandomExercise } from './selectExercise.ts'

const baseExercise = { metadata: {}, generateParameters: () => ({}), getInitialState: () => ({}) }
const soloExercise = { ...baseExercise, processSoloAction: () => ({ state: {} }) } satisfies Exercise
const groupExercise = { ...baseExercise, processGroupActions: () => ({ state: {} }) } satisfies Exercise
const dualModeExercise = { ...baseExercise, processSoloAction: () => ({ state: {} }), processGroupActions: () => ({ state: {} }) } satisfies Exercise

afterEach(() => vi.restoreAllMocks())

describe('selectRandomExercise', () => {
	it('only selects exercises supporting the requested mode', () => {
		expect(selectRandomExercise({ soloExercise, groupExercise }, 'solo')).toBe('soloExercise')
		expect(selectRandomExercise({ soloExercise, groupExercise }, 'group')).toBe('groupExercise')
	})

	it('accepts dual-mode exercises and respects weights', () => {
		vi.spyOn(Math, 'random').mockReturnValue(0.5)
		const excluded = { ...dualModeExercise, metadata: { weight: 0 } }
		expect(selectRandomExercise({ excluded, selected: dualModeExercise }, 'solo')).toBe('selected')
		expect(selectRandomExercise({ excluded, selected: dualModeExercise }, 'group')).toBe('selected')
	})

	it('rejects empty or mode-incompatible collections', () => {
		expect(() => selectRandomExercise({ soloExercise }, 'group')).toThrow(/mode "group"/)
		expect(() => selectRandomExercise({}, 'solo')).toThrow(/mode "solo"/)
	})
})
