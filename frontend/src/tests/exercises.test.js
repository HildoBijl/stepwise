import { describe, expect, it } from 'vitest'

import React from 'react'
import { fireEvent, render, waitFor, within } from '@testing-library/react'
import { MockedProvider } from '@apollo/client/testing/react'
import ResizeObserver from 'resize-observer-polyfill'
import { ThemeProvider } from '@mui/material/styles'

import { noop } from '@step-wise/js-utils'
import { LocalExerciseSession } from '@step-wise/exercise-manager'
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
						if (module.exerciseComponent) {
							const registrations = await loadExerciseRegistrations(skill.id, 'all')
							const session = <TestProvider><LocalExerciseSession exercises={registrations} exerciseId={exerciseId} context={undefined} mode="demo" /></TestProvider>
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
								const queries = within(container)
								if (shared.type === 'mono') {
									// Check the worked solution through the exercise's ordinary submission flow.
									if (shared.getSolution) {
										fireEvent.click(await queries.findByRole('button', { name: 'Insert solution' }))
										fireEvent.click(queries.getByRole('button', { name: 'Submit and check' }))
										await queries.findByRole('button', { name: 'Next exercise' })
										fireEvent.click(queries.getByRole('button', { name: 'Solution' }))
									} else {
										fireEvent.click(await queries.findByRole('button', { name: 'I give up' }))
										await queries.findByRole('button', { name: 'Next exercise' })
									}
									expect(queries.getByRole('button', { name: 'Solution' }).getAttribute('aria-expanded')).toBe('true')
								} else {
									// Walk through every step, checking its worked solution through the ordinary submission flow.
									fireEvent.click(await queries.findByRole('button', { name: 'Solve this Step-Wise' }))
									await queries.findByRole('button', { name: 'I give up this step' })
									for (let step = 0; step < shared.metadata.steps.length; step++) {
										if (shared.getSolution) {
											fireEvent.click(await queries.findByRole('button', { name: 'Insert solution' }))
											fireEvent.click(queries.getByRole('button', { name: 'Submit and check' }))
										} else fireEvent.click(await queries.findByRole('button', { name: 'I give up this step' }))
										await waitFor(() => {
											const solutions = queries.getAllByRole('button', { name: 'Solution' })
											expect(solutions).toHaveLength(step + 1)
										})
										const solution = queries.getAllByRole('button', { name: 'Solution' })[step]
										if (solution.getAttribute('aria-expanded') !== 'true') fireEvent.click(solution)
										expect(solution.getAttribute('aria-expanded')).toBe('true')
									}
									await queries.findByRole('button', { name: 'Next exercise' })
								}
								await waitFor(() => expect(queries.queryByText('Loading solution…')).toBeNull())
								expect(queries.queryByText('The solution could not be loaded.')).toBeNull()
								expect(container.querySelector('form')).toBeTruthy()
							} finally {
								unmount()
							}
							return
						}

						// Keep rendering coverage for the authored files that are still awaiting migration.
						const storedParameters = await shared.generateParameters({ example: false, context: undefined })
						const initialState = await shared.getInitialState({ parameters: storedParameters, context: undefined })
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
