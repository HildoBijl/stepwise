import { describe, expect, it } from 'vitest'

import React from 'react'
import { fireEvent, render, within } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing/react'
import ResizeObserver from 'resize-observer-polyfill'
import { ThemeProvider } from '@mui/material/styles'

import { noop } from '@step-wise/js-utils'
import { ConnectedExerciseSession, LocalExerciseSession } from '@step-wise/exercise-manager'
import { moduleTree } from '@step-wise/module-tree'
import { VirtualKeyboardProvider } from '@step-wise/input-components'
import { resolveSolution, resolveStaticSolution } from '@step-wise/input-exercises'
import { getAllExercises } from '@step-wise/exercises'
import { I18nProvider, TranslationGroup } from '@step-wise/i18n'

import { CURRENT_USER_QUERY } from 'api/user/queries'
import { ModalManager } from 'ui/components'
import { ExerciseContext } from 'ui/eduTools'
import { loadExerciseModule, loadExerciseRegistrations } from 'ui/eduTools/exercises/containers/exerciseRegistrations'
import { ModuleTranslationScope } from 'ui/eduTools/skills/components'
import { TestProvider } from 'ui/admin'
import theme from 'ui/theme'

const apolloMocks = [{ request: { query: CURRENT_USER_QUERY }, result: { data: { me: null } }, maxUsageCount: Infinity }]

async function loadExercise(skill, exerciseId) {
	const exercise = await loadExerciseModule(skill.id, exerciseId)
	if (!exercise) throw new Error(`No frontend exercise module found for "${skill.id}/${exerciseId}".`)
	return exercise
}

// Polyfill ResizeObserver for components that measure their layout.
window.ResizeObserver = ResizeObserver

describe('Check all exercises:', () => {
	Object.values(moduleTree).forEach(skill => {
		describe(`Skill ${skill.id}`, () => {
			const exercises = getAllExercises(skill.id)
			if (Object.keys(exercises).length === 0) {
				it.skip('has no frontend exercises yet', () => {})
				return
			}
			Object.entries(exercises).forEach(([exerciseId, exercise]) => {
				describe(`Exercise ${exerciseId}`, () => {
					it('has a front-end exercise component', async () => {
						const module = await loadExercise(skill, exerciseId)
						if (exercise.type === 'mono') expect(typeof module.exerciseComponent).toBe('function')
						const Exercise = module.exerciseComponent ?? module.default
						expect(typeof Exercise).toBe('function')
					})

					it('renders properly', async () => {
						const shared = exercise
						const module = await loadExercise(skill, exerciseId)
						const storedParameters = await shared.generateParameters({ example: false, context: undefined })
						const initialState = await shared.getInitialState({ parameters: storedParameters, context: undefined })
						if (module.exerciseComponent) {
							const registrations = await loadExerciseRegistrations(skill.id, 'all')
							const session = shared.type === 'mono'
								? <TestProvider><LocalExerciseSession exercises={registrations} exerciseId={exerciseId} context={undefined} mode="demo" /></TestProvider>
								: <ConnectedExerciseSession exercises={registrations} context={undefined}
									attempt={{ id: 'test', exerciseId, mode: 'solo', parameters: storedParameters, initialState, history: [] }} onSubmitAction={noop} />
							const { container, unmount } = render(<MockedProvider mocks={apolloMocks}>
								<I18nProvider locale="en" sourceLocale="en">
									<ThemeProvider theme={theme}>
										<VirtualKeyboardProvider>
											<ModuleTranslationScope moduleId={skill.id}>
												<TranslationGroup path="practice">
													{session}
												</TranslationGroup>
											</ModuleTranslationScope>
										</VirtualKeyboardProvider>
									</ThemeProvider>
								</I18nProvider>
							</MockedProvider>)
							try {
								if (shared.type === 'mono') {
									const queries = within(container)
									fireEvent.click(await queries.findByRole('button', { name: 'Insert solution' }))
									fireEvent.click(queries.getByRole('button', { name: 'Submit and check' }))
									await queries.findByRole('button', { name: 'Next exercise' })
									fireEvent.click(queries.getByRole('button', { name: 'Solution' }))
								}
								expect(container.querySelector('form')).toBeTruthy()
							} finally {
								unmount()
							}
							return
						}

						// Keep rendering coverage for the authored files that are still awaiting migration.
						const Exercise = module.default
						const parameters = shared.valueOperations.deserialize(storedParameters)
						const staticSolution = await resolveStaticSolution(shared, parameters, undefined)
						const exerciseData = {
							exerciseId,
							mode: 'solo',
							parameters,
							valueOperations: shared.valueOperations,
							history: [],
							instance: { mode: 'solo', parameters: storedParameters, initialState, history: [] },
							state: initialState,
							submitting: false,
							submitAction: noop,
							startNewExercise: noop,
							shared: shared,
							solution: shared.getSolution && await resolveSolution(shared, parameters, undefined, staticSolution, undefined),
						}
						expect(() => render(
							<MockedProvider mocks={apolloMocks}>
								<I18nProvider locale="en" sourceLocale="en">
									<ThemeProvider theme={theme}>
										<ModalManager>
											<ModuleTranslationScope moduleId={skill.id}>
												<TranslationGroup path="practice">
													<ExerciseContext.Provider value={exerciseData}>
														<Exercise />
													</ExerciseContext.Provider>
												</TranslationGroup>
											</ModuleTranslationScope>
										</ModalManager>
									</ThemeProvider>
								</I18nProvider>
							</MockedProvider>
						)).not.toThrow()
					})
				})
			})
		})
	})
})
