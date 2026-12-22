import { describe, expect, it, vi } from 'vitest'

import type { Exercise } from '@step-wise/exercise-definition'
import type { SkillLevelSet } from '@step-wise/skill-tracking'

import { generateSkillBasedExerciseInstance } from './generateExercise.ts'

describe('generateSkillBasedExerciseInstance', () => {
	it('creates a solo instance from the selected exercise', async () => {
		const exercise = {
			metadata: {}, generateParameters: () => ({ value: 2 }), getInitialState: () => ({ done: false }), processSoloAction: () => ({ state: {} }),
		} satisfies Exercise
		const loadSkillLevelSet = vi.fn(async () => ({} as SkillLevelSet))

		await expect(generateSkillBasedExerciseInstance({ sample: exercise }, loadSkillLevelSet)).resolves.toEqual({
			exerciseId: 'sample', exerciseVersion: 1, mode: 'solo', parameters: { value: 2 }, initialState: { done: false }, history: [],
		})
		expect(loadSkillLevelSet).not.toHaveBeenCalled()
	})

	it('stores the selected exercise version', async () => {
		const exercise = {
			metadata: { version: 3 }, generateParameters: () => ({}), getInitialState: () => ({}), processSoloAction: () => ({ state: {} }),
		} satisfies Exercise

		await expect(generateSkillBasedExerciseInstance({ sample: exercise }, async () => ({} as SkillLevelSet))).resolves.toMatchObject({ exerciseVersion: 3 })
	})

	it('passes context to the selected exercise', async () => {
		const context = { moduleId: 'algebra' }
		const generateParameters = vi.fn(({ context }) => ({ moduleId: context.moduleId }))
		const exercise = {
			metadata: {}, generateParameters, getInitialState: () => ({}), processSoloAction: ({ state }) => ({ state }),
		} satisfies Exercise<any, any, any, any, any, any, typeof context>

		await generateSkillBasedExerciseInstance({ sample: exercise }, async () => ({} as SkillLevelSet), [], context)
		expect(generateParameters).toHaveBeenCalledWith({ example: false, context })
	})
})
