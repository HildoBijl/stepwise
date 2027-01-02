import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'
import { beforeEach, expect, it, vi } from 'vitest'

import { exercises } from '@step-wise/exercises'
import { asEquation, asExpression, equationToInputValue, expressionToInputValue, serializeEquation, serializeExpression } from '@step-wise/cas'
import { createForce, createMoment, serializeLoad } from '@step-wise/engineering-mechanics'
import { I18nProvider } from '@step-wise/i18n'
import { PrecisionNumber, Unit, serializePrecisionNumber, serializeUnit } from '@step-wise/physics-core'

import { loadCatalog } from 'i18n/loadCatalog'
import { CurrentExercise } from 'ui/eduTools/course/CourseStudentSkillPage/CurrentExercise'
import { ExamplePage } from 'ui/eduTools/exercises/ExamplePage'
import { ExercisePage } from 'ui/eduTools/exercises/ExercisePage'
import { BlankExercise } from 'ui/eduTools/exercises/containers/BlankExercise'
import { MechanicsExerciseTest } from 'ui/pages/MechanicsExerciseTest'
import theme from 'ui/theme'

const api = vi.hoisted(() => ({
	user: undefined,
	isAdmin: false,
	group: undefined,
	skill: undefined,
	latest: undefined,
	stored: undefined,
	start: vi.fn(),
	submit: vi.fn(),
	startGroup: vi.fn(),
	submitGroup: vi.fn(),
	cancel: vi.fn(),
	resolve: vi.fn(),
}))

vi.mock('api', async importOriginal => ({
	...await importOriginal(),
	useUser: () => api.user,
	useUserId: () => api.user?.id,
	useIsAdmin: () => api.isAdmin,
	useIsUserLoading: () => false,
	useActiveGroup: () => api.group,
	useActiveGroupState: () => ({ loading: false }),
	useSkill: () => ({ skill: api.skill, loading: false }),
	useStartExercise: () => [api.start],
	useSubmitExerciseAction: () => [api.submit],
	useLatestGroupExercise: () => ({ exercise: api.latest, loading: false }),
	useGroupExercise: () => ({ exercise: api.stored, loading: false }),
	useStartGroupExercise: () => [api.startGroup],
	useSubmitGroupAction: () => [api.submitGroup],
	useCancelGroupAction: () => [api.cancel],
	useResolveGroupEvent: () => [api.resolve],
}))

const skillId = 'enterInteger'
const attempt = {
	id: 'solo-attempt', exerciseId: skillId, mode: 'solo', parameters: { x: -7 }, initialState: {}, history: [], eventIndex: 0,
}
const answer = { type: 'input', input: { ans: { type: 'Integer', value: '7' } } }
const feedbackEvent = {
	action: answer, state: { attempted: true }, report: { ans: { correct: false, note: { code: 'missingMinusSign' } } },
}

function Providers({ children }) {
	return <ThemeProvider theme={theme}>
		<I18nProvider locale="en" sourceLocale="en">{children}</I18nProvider>
	</ThemeProvider>
}

beforeEach(() => {
	vi.resetAllMocks()
	api.user = undefined
	api.isAdmin = false
	api.group = undefined
	api.skill = undefined
	api.latest = undefined
	api.stored = undefined
	window.sessionStorage.clear()
})

it('grades a free-body diagram in a local exercise and colors the submitted loads', async () => {
	render(<MechanicsExerciseTest />, { wrapper: Providers })
	const field = await screen.findByRole('group', { name: 'Free-body diagram' })
	const check = screen.getByRole('button', { name: 'Submit and check' })
	const paste = loads => fireEvent.paste(field, { clipboardData: { getData: () => JSON.stringify(loads.map(serializeLoad)) } })
	const moment = createMoment({ position: [365, 150], clockwise: true })
	const wrongForce = createForce({ position: [115, 150], angle: Math.PI / 2, applicationPointAt: 'start' })
	const getColor = index => screen.getByRole('group', { name: 'Free-body diagram' }).querySelector(`[data-load-index="${index}"] path`).getAttribute('stroke')
	paste([moment])
	fireEvent.click(check)
	await screen.findByText(/There is still a load missing\. Take another look at point A\./)
	expect(getColor(0)).toBe(theme.palette.success.main)

	paste([wrongForce])
	fireEvent.click(check)
	await screen.findByText('Check the direction of the highlighted force.')
	expect(getColor(0)).toBe(theme.palette.success.main)
	expect(getColor(1)).toBe(theme.palette.error.main)

	fireEvent.keyDown(field, { key: 'a', ctrlKey: true })
	fireEvent.keyDown(field, { key: 'Delete' })
	paste([moment, createForce({ position: [115, 150], angle: -Math.PI / 2, applicationPointAt: 'start' })])
	fireEvent.click(check)
	await screen.findByRole('button', { name: 'Next exercise' })
	expect(getColor(0)).toBe(theme.palette.success.main)
	expect(getColor(1)).toBe(theme.palette.success.main)
})

it('renders guest practice and examples through the authored exercise', async () => {
	const { rerender } = render(<ExercisePage skillId={skillId} />, { wrapper: Providers })
	await screen.findByText('Practice exercise')
	await screen.findByRole('textbox')
	fireEvent.click(screen.getByRole('button', { name: 'Submit and check' }))
	await screen.findByText('Enter a valid integer.')
	expect(api.submit).not.toHaveBeenCalled()

	rerender(<ExamplePage skillId={skillId} />)
	await screen.findByText('Example exercise')
	const input = await screen.findByRole('textbox')
	fireEvent.change(input, { target: { value: '4' } })
	fireEvent.click(screen.getByRole('button', { name: 'Refresh example' }))
	await waitFor(() => expect(screen.getByRole('textbox').value).toBe(''))
	expect(screen.getByRole('button', { name: 'Solution' }).getAttribute('aria-expanded')).toBe('false')
})

it('lets a step example select a fresh step without generating new parameters', async () => {
	const definition = exercises.demo.stepExercises.summationAndMultiplication.examples.summationAndMultiplication1
	const generateParameters = vi.spyOn(definition, 'generateParameters')
	try {
		render(<ExamplePage skillId="summationAndMultiplication" />, { wrapper: Providers })
		const mainAnswer = await screen.findByRole('textbox', { name: 'Answer' })
		fireEvent.change(mainAnswer, { target: { value: '1' } })
		fireEvent.click(screen.getByRole('button', { name: 'Example step' }))
		fireEvent.click(await screen.findByRole('menuitemradio', { name: 'Try out step 2' }))
		await screen.findByRole('textbox', { name: 'Step answer' })
		expect(screen.queryByRole('textbox', { name: 'Answer' })).toBeNull()

		fireEvent.click(screen.getByRole('button', { name: 'Example step' }))
		fireEvent.click(await screen.findByRole('menuitemradio', { name: 'Try the main exercise' }))
		expect((await screen.findByRole('textbox', { name: 'Answer' })).value).toBe('')
		expect(generateParameters).toHaveBeenCalledOnce()
	} finally {
		generateParameters.mockRestore()
	}
})

it('uses the exercise parity check before the default integer hint', async () => {
	const definition = exercises.demo.inputs.enterInteger.exercises.enterInteger
	const generateParameters = vi.spyOn(definition, 'generateParameters').mockResolvedValueOnce({ x: -7 })
	try {
		render(<ExercisePage skillId={skillId} />, { wrapper: Providers })
		const input = await screen.findByRole('textbox')
		const check = screen.getByRole('button', { name: 'Submit and check' })
		fireEvent.change(input, { target: { value: '6' } })
		fireEvent.click(check)
		const hint = await screen.findByText('The answer should be odd.')
		expect(input.getAttribute('aria-describedby')).toBe(hint.id)

		fireEvent.change(input, { target: { value: '7' } })
		fireEvent.click(check)
		await screen.findByText('You forgot the minus sign.')
	} finally {
		generateParameters.mockRestore()
	}
})

it('rejects double the requested integer and accepts the requested value', async () => {
	const definition = exercises.demo.inputs.enterInteger.exercises.enterInteger
	const generateParameters = vi.spyOn(definition, 'generateParameters').mockResolvedValueOnce({ x: 8 })
	try {
		render(<ExercisePage skillId={skillId} />, { wrapper: Providers })
		const input = await screen.findByRole('textbox')
		const check = screen.getByRole('button', { name: 'Submit and check' })
		fireEvent.change(input, { target: { value: '16' } })
		fireEvent.click(check)
		await screen.findByText('Your answer is too large.')
		expect(screen.queryByRole('button', { name: 'Next exercise' })).toBeNull()
		fireEvent.change(input, { target: { value: '8' } })
		fireEvent.click(check)
		await screen.findByRole('button', { name: 'Next exercise' })
	} finally {
		generateParameters.mockRestore()
	}
})

it('grades scientific notation in the migrated enterFloat exercise', async () => {
	const definition = exercises.physics.inputs.enterFloat.exercises.enterFloat
	const generateParameters = vi.spyOn(definition, 'generateParameters')
		.mockResolvedValueOnce({ x: serializePrecisionNumber(new PrecisionNumber('1.20 * 10^3')) })
	try {
		render(<ExercisePage skillId="enterFloat" />, { wrapper: Providers })
		const editor = await screen.findByRole('textbox')
		act(() => editor.focus())
		fireEvent.paste(editor, { clipboardData: { getData: () => '-1.20 * 10^3' } })
		const check = screen.getByRole('button', { name: 'Submit and check' })
		fireEvent.click(check)
		await screen.findByText("You haven't used the right sign. Check your pluses and minuses.")

		fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
		fireEvent.paste(editor, { clipboardData: { getData: () => '1.20 * 10^3' } })
		fireEvent.click(check)
		await screen.findByRole('button', { name: 'Next exercise' })
		expect(screen.getByRole('textbox')).toBe(editor)
		expect(editor.getAttribute('aria-readonly')).toBe('true')
		expect(editor.tabIndex).toBe(-1)
		expect(screen.getByText('3', { selector: 'sup[data-part="power"]' })).toBeTruthy()
	} finally {
		generateParameters.mockRestore()
	}
})

it('validates variables and grades the exact expression in enterExpression', async () => {
	const definition = exercises.mathematics.inputs.enterExpression.exercises.enterExpression
	const generateParameters = vi.spyOn(definition, 'generateParameters').mockResolvedValueOnce({ expression: serializeExpression(asExpression('x^2+y')) })
	try {
		render(<ExercisePage skillId="enterExpression" />, { wrapper: Providers })
		const editor = await screen.findByRole('textbox', { name: 'Enter the expression here' })
		const check = screen.getByRole('button', { name: 'Submit and check' })
		const paste = value => {
			act(() => editor.focus())
			fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
			fireEvent.paste(editor, { clipboardData: { getData: () => value } })
			fireEvent.click(check)
		}
		paste('x^2+z')
		await screen.findByText(/Unknown variable/)
		expect(editor.getAttribute('aria-invalid')).toBe('true')

		paste('y+x^2')
		await screen.findByText('Your expression is mathematically equivalent to the expected answer. Try writing it in the required form.')

		paste('x^2+y')
		await screen.findByRole('button', { name: 'Next exercise' })
		expect(screen.getByRole('group', { name: 'Enter the expression here' })).toBe(editor)
		expect(editor.tabIndex).toBe(-1)
	} finally {
		generateParameters.mockRestore()
	}
})

it.each(['Enter', 'Check'])('focuses Next exercise after submitting an expression with %s', async method => {
	api.isAdmin = true
	const definition = exercises.mathematics.calculation.powers.rewriteNegativePower.exercises.negativeExponentToFraction
	const generateParameters = vi.spyOn(definition, 'generateParameters').mockResolvedValueOnce({ a: 2, b: 3 })
	const grading = Promise.withResolvers()
	const reduce = definition.processSoloAction
	const processSoloAction = vi.spyOn(definition, 'processSoloAction').mockImplementationOnce(async data => {
		await grading.promise
		return reduce(data)
	})
	try {
		render(<MemoryRouter initialEntries={['/rewriteNegativePower/negativeExponentToFraction']}>
			<Routes><Route path="/:skillId/:exerciseName" element={<BlankExercise />} /></Routes>
		</MemoryRouter>, { wrapper: Providers })
		const editor = await screen.findByRole('textbox')
		act(() => editor.focus())
		fireEvent.paste(editor, { clipboardData: { getData: () => '1/8' } })
		const check = screen.getByRole('button', { name: 'Submit and check' })
		if (method === 'Enter') fireEvent.keyDown(editor, { key: 'Enter' })
		else {
			act(() => check.focus())
			fireEvent.click(check)
		}
		await waitFor(() => expect(editor.getAttribute('aria-readonly')).toBe('true'))
		// Browsers can drop focus when contentEditable is removed or a button is disabled.
		act(() => document.activeElement.blur())
		grading.resolve()
		const next = await screen.findByRole('button', { name: 'Next exercise' })
		expect(document.activeElement).toBe(next)
	} finally {
		grading.resolve()
		generateParameters.mockRestore()
		processSoloAction.mockRestore()
	}
})

it('requires a changed equivalent equation in enterEquation', async () => {
	const definition = exercises.mathematics.inputs.enterEquation.exercises.enterEquation
	const generateParameters = vi.spyOn(definition, 'generateParameters').mockResolvedValueOnce({ equation: serializeEquation(asEquation('x+1=2')) })
	try {
		render(<ExercisePage skillId="enterEquation" />, { wrapper: Providers })
		const editor = await screen.findByRole('textbox', { name: 'Enter the equation here' })
		const check = screen.getByRole('button', { name: 'Submit and check' })
		const paste = value => {
			act(() => editor.focus())
			fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
			fireEvent.paste(editor, { clipboardData: { getData: () => value } })
			fireEvent.click(check)
		}
		paste('x+1=2')
		await screen.findByText('This is still the original equation. Try rewriting it.')
		paste('2x+2=4')
		await screen.findByRole('button', { name: 'Next exercise' })
	} finally {
		generateParameters.mockRestore()
	}
})

it('grades the exact unit representation and accepts a corrected order', async () => {
	const definition = exercises.physics.inputs.enterUnit.exercises.enterUnit
	const generateParameters = vi.spyOn(definition, 'generateParameters')
		.mockResolvedValueOnce({ unit: serializeUnit(new Unit('kg * m / s^2')) })
	try {
		render(<ExercisePage skillId="enterUnit" />, { wrapper: Providers })
		const editor = await screen.findByRole('textbox')
		act(() => editor.focus())
		fireEvent.paste(editor, { clipboardData: { getData: () => 'm * kg / s^2' } })
		const check = screen.getByRole('button', { name: 'Submit and check' })
		fireEvent.click(check)
		await screen.findByText('The unit is equivalent, but the order of its factors is different from what is required.')

		fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
		fireEvent.paste(editor, { clipboardData: { getData: () => 'kg * m / s^2' } })
		fireEvent.click(check)
		await screen.findByRole('button', { name: 'Next exercise' })
	} finally {
		generateParameters.mockRestore()
	}
})

it('grades the constant with a unit hint and a correct accuracy advisory', async () => {
	const definition = exercises.physics.inputs.lookUpConstant.exercises.lookUpConstant
	const generateParameters = vi.spyOn(definition, 'generateParameters').mockResolvedValueOnce({ constant: 'c' })
	try {
		render(<ExercisePage skillId="lookUpConstant" />, { wrapper: Providers })
		const editor = await screen.findByRole('textbox')
		act(() => editor.focus())
		fireEvent.paste(editor, { clipboardData: { getData: () => '299780000 kg' } })
		const check = screen.getByRole('button', { name: 'Submit and check' })
		fireEvent.click(check)
		await screen.findByText('This unit has the wrong physical dimension. Check which unit you need.')

		fireEvent.keyDown(editor, { key: 'a', ctrlKey: true })
		fireEvent.paste(editor, { clipboardData: { getData: () => '299780000 m/s' } })
		fireEvent.click(check)
		await screen.findByText("You're still within the margin, but this could be more accurate.")
		await screen.findByRole('button', { name: 'Next exercise' })
	} finally {
		generateParameters.mockRestore()
	}
})

it.each([
	['processNameToProperty', 'Dit geldt voor een isochoor proces.'],
	['propertyToProcessName', 'Een isochoor proces is een proces waarbij de lucht een constant volume houdt.'],
	['findProcessCoefficient', 'Dit geldt voor een isochoor proces (constant volume).'],
])('grades and reveals the solution for recognizeProcessTypes/%s', async (exerciseId, wrongHint) => {
	const definition = exercises.physics.thermodynamics.basicLaws.recognizeProcessTypes.exercises[exerciseId]
	const generateParameters = vi.spyOn(definition, 'generateParameters').mockResolvedValueOnce({ type: 0, mapping: [1, 0, 2, 3] })
	try {
		render(<MemoryRouter initialEntries={[`/recognizeProcessTypes/${exerciseId}`]}>
			<Routes><Route path="/:skillId/:exerciseName" element={<BlankExercise />} /></Routes>
		</MemoryRouter>, { wrapper: Providers })
		const [wrong] = await screen.findAllByRole('radio')
		fireEvent.click(wrong)
		fireEvent.click(screen.getByRole('button', { name: 'Submit and check' }))
		await waitFor(() => expect(wrong.closest('li').textContent).toContain(wrongHint))
		expect(screen.queryByRole('img', { name: 'Correct option' })).toBeNull()
		expect(screen.getByRole('img', { name: 'Incorrect option' })).toBeTruthy()
		fireEvent.click(screen.getByRole('button', { name: 'I give up' }))
		await screen.findByRole('img', { name: 'Correct option' })
		const [wrongAfter, expectedAfter] = screen.getAllByRole('radio')
		expect(wrongAfter.closest('li').textContent).toContain(wrongHint)
		expect(expectedAfter.closest('li').contains(screen.getByRole('img', { name: 'Correct option' }))).toBe(true)
		expect(expectedAfter.hasAttribute('aria-describedby')).toBe(false)
	} finally {
		generateParameters.mockRestore()
	}
})

it('runs the named developer playground exercise locally', async () => {
	render(<MemoryRouter initialEntries={['/enterInteger/enterInteger']}>
		<Routes><Route path="/:skillId/:exerciseName" element={<BlankExercise />} /></Routes>
	</MemoryRouter>, { wrapper: Providers })
	await screen.findByRole('textbox')
	fireEvent.click(screen.getByRole('button', { name: 'I give up' }))
	await waitFor(() => expect(screen.getByRole('button', { name: 'Solution' }).getAttribute('aria-expanded')).toBe('true'))
	expect(api.start).not.toHaveBeenCalled()
})

it('starts and resumes signed-in attempts and submits against the current event index', async () => {
	api.user = { id: 'alice' }
	const page = <ExercisePage skillId={skillId} />
	const { rerender } = render(page, { wrapper: Providers })
	await waitFor(() => expect(api.start).toHaveBeenCalledOnce())
	api.skill = { latestExercise: { ...attempt, eventIndex: 3 } }
	await act(async () => rerender(<ExercisePage skillId={skillId} />))
	const input = await screen.findByRole('textbox')
	fireEvent.change(input, { target: { value: '7' } })
	fireEvent.click(screen.getByRole('button', { name: 'Submit and check' }))
	await waitFor(() => expect(api.submit).toHaveBeenCalledWith('solo-attempt', 3, answer))

	api.skill = { latestExercise: { ...attempt, history: [feedbackEvent], eventIndex: 4 } }
	rerender(<ExercisePage skillId={skillId} />)
	await screen.findByText('You forgot the minus sign.')
	expect(input.value).toBe('7')
})

it('updates solution insertion access without resetting the exercise input', async () => {
	api.user = { id: 'alice' }
	api.skill = { latestExercise: attempt }
	const { rerender } = render(<ExercisePage skillId={skillId} />, { wrapper: Providers })
	const input = await screen.findByRole('textbox')
	expect(screen.queryByRole('button', { name: 'Insert solution' })).toBeNull()
	fireEvent.change(input, { target: { value: '12' } })

	api.isAdmin = true
	rerender(<ExercisePage skillId={skillId} />)
	const insert = await screen.findByRole('button', { name: 'Insert solution' })
	expect(screen.getByRole('textbox').value).toBe('12')
	fireEvent.click(insert)
	expect(screen.getByRole('textbox').value).toBe('−7')
	expect(api.submit).not.toHaveBeenCalled()
})

it('connects group submissions, withdrawal and grading to the displayed attempt', async () => {
	api.user = { id: 'alice' }
	api.group = { code: 'group', members: [{ userId: 'alice', name: 'Alice', active: true }, { userId: 'bob', name: 'Bob', active: true }] }
	const groupAttempt = { ...attempt, id: 'group-attempt', mode: 'group', eventIndex: 5 }
	const alice = { userId: 'alice', action: answer }
	const bob = { userId: 'bob', action: structuredClone(answer) }
	api.latest = groupAttempt
	const { rerender } = render(<ExercisePage skillId={skillId} />, { wrapper: Providers })
	const input = await screen.findByRole('textbox')
	fireEvent.change(input, { target: { value: '7' } })
	fireEvent.click(screen.getByRole('button', { name: 'Send submission' }))
	await waitFor(() => expect(api.submitGroup).toHaveBeenCalledWith(groupAttempt.id, 5, answer))

	api.latest = { ...groupAttempt, history: [{ actions: [alice] }] }
	rerender(<ExercisePage skillId={skillId} />)
	await screen.findByText('Missing:')
	expect(screen.getByText('Bob')).toBeTruthy()
	expect(screen.queryByRole('button', { name: 'Check submissions' })).toBeNull()
	fireEvent.click(screen.getByRole('button', { name: 'Cancel submission' }))
	await waitFor(() => expect(api.cancel).toHaveBeenCalledWith(groupAttempt.id, 5))

	api.latest = { ...groupAttempt, history: [{ actions: [alice, bob] }] }
	rerender(<ExercisePage skillId={skillId} />)
	expect(screen.getByText('Alice').closest('[role="list"]')).toBe(screen.getByText('Bob').closest('[role="list"]'))
	expect(screen.getAllByRole('button', { name: 'View submission' })).toHaveLength(1)
	fireEvent.click(await screen.findByRole('button', { name: 'Check submissions' }))
	await waitFor(() => expect(api.resolve).toHaveBeenCalledWith(groupAttempt.id, 5))

	api.stored = api.latest
	api.latest = { ...groupAttempt, id: 'later-group-attempt', history: [] }
	rerender(<ExercisePage skillId={skillId} />)
	expect(screen.getByRole('button', { name: 'Check submissions' })).toBeTruthy()
	fireEvent.click(screen.getByRole('button', { name: 'Open latest exercise' }))
	expect(screen.queryByRole('button', { name: 'Check submissions' })).toBeNull()
})

it('shows only the selected submission during inspection', async () => {
	const exercise = { ...attempt, history: [feedbackEvent] }
	const { rerender } = render(<CurrentExercise {...{ skillId, exercise }} submissionIndex={0} participantId="alice" />, { wrapper: Providers })
	const answer = await screen.findByRole('group', { name: /Enter.*here/ })
	expect(answer.textContent).toBe('7')
	expect(screen.queryByRole('textbox')).toBeNull()
	await screen.findByText('You forgot the minus sign.')
	rerender(<CurrentExercise {...{ skillId, exercise }} submissionIndex={-1} participantId="alice" />)
	expect(answer.textContent).toBe('')
	expect(screen.queryByText('You forgot the minus sign.')).toBeNull()
})

it('uses the existing Dutch catalog for the exercise and its field feedback', async () => {
	const exercise = { ...attempt, history: [feedbackEvent] }
	render(<I18nProvider locale="nl" sourceLocale="en" loadCatalog={loadCatalog}>
		<CurrentExercise {...{ skillId, exercise }} submissionIndex={0} participantId="alice" />
	</I18nProvider>)
	await screen.findByRole('group', { name: /Vul hier/ })
	await screen.findByText(/Je klikt op het invoervak/)
	await screen.findByText('Je bent het minteken vergeten.')
})

it.each([
	{
		skill: 'enterExpression', locale: 'nl',
		parameters: { expression: serializeExpression(asExpression('x^2+y')) },
		input: expressionToInputValue(asExpression('y+x^2')), code: 'equivalentExpression',
		label: 'Voer hier de uitdrukking in', problem: /Voer de uitdrukking/, solution: /Er is hier niet echt een oplossing/,
		hint: 'Je uitdrukking is wiskundig equivalent aan het verwachte antwoord. Probeer die in de gevraagde vorm te schrijven.',
	},
	{
		skill: 'enterEquation', locale: 'de',
		parameters: { equation: serializeEquation(asEquation('x+1=2')) },
		input: equationToInputValue(asEquation('x+1=2')), code: 'originalEquation',
		label: 'Hier die Gleichung eingeben', problem: /Betrachte die Gleichung/, solution: /Es gibt viele Möglichkeiten/,
		hint: 'Das ist noch die ursprüngliche Gleichung. Versuche, sie umzuformen.',
	},
])('uses the $locale translations when inspecting $skill', async ({ skill, locale, parameters, input, code, label, problem, solution, hint }) => {
	const exercise = {
		...attempt, exerciseId: skill, parameters,
		history: [{ action: { type: 'input', input: { ans: input } }, state: { attempted: true }, report: { ans: { correct: false, note: { code } } } }],
	}
	render(<I18nProvider locale={locale} sourceLocale="en" loadCatalog={loadCatalog}>
		<CurrentExercise skillId={skill} exercise={exercise} submissionIndex={0} participantId="alice" />
	</I18nProvider>)
	await screen.findByRole('group', { name: label })
	await screen.findByText(problem)
	await screen.findByText(solution)
	await screen.findByText(hint)
})

it('shows an unavailable state for a skill without example exercises', async () => {
	render(<ExamplePage skillId="applyProductRule" />, { wrapper: Providers })
	await screen.findByText('This exercise is currently unavailable.')
	expect(screen.queryByRole('textbox')).toBeNull()
})

it('renders the converted step exercise with translated problem, solution and per-option feedback', async () => {
	const stepAttempt = {
		...attempt, exerciseId: 'summationAndMultiplication1', parameters: { a: 2, b: 3, c: 4, mapping: [0, 1] },
		history: [
			{ action: { type: 'giveUp' }, state: { split: true, step: 1, 1: {} } },
			{ action: { type: 'input', input: { order: { type: 'MultipleChoice', value: 1 } } }, state: { split: true, step: 2, 1: { solved: true, done: true }, 2: {} }, report: { order: { correct: true, subfields: { 1: { correct: true } } } } },
		],
	}
	render(<I18nProvider locale="nl" sourceLocale="en" loadCatalog={loadCatalog}>
		<CurrentExercise skillId="summationAndMultiplication" exercise={stepAttempt} submissionIndex={1} participantId="alice" />
	</I18nProvider>)
	await screen.findByText('Bepaal welke operatie eerst uitgevoerd moet worden.')
	await screen.findByText('Ja! Vermenigvuldiging gaat inderdaad voor.')
	await screen.findByText('Vermenigvuldigen gaat altijd voor optellen.')
	await screen.findByText('Stap 1')
	await screen.findByText('Bereken de vermenigvuldiging.')
})
