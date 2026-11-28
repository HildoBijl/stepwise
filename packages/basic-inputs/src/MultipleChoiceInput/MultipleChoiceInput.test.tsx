// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Form } from '@step-wise/form'
import { type GradingFeedbackSnapshot, FeedbackProvider } from '@step-wise/input-components'
import { type MultipleChoiceInputValue, multipleChoiceInputValueAdapter } from '@step-wise/value-types'

import { type MultipleChoiceInputProps, MultipleChoiceInput } from './index.ts'

const choices = ['First', 'Second', 'Third']

function renderChoice(props: Partial<MultipleChoiceInputProps> = {}, value?: MultipleChoiceInputValue['value'], feedback?: GradingFeedbackSnapshot) {
	const onSubmit = vi.fn()
	const initialInputValues = value === undefined ? undefined : { answer: { type: 'MultipleChoice', value } } as const
	const field = <MultipleChoiceInput fieldId="answer" choices={choices} {...props} />
	render(<Form<{ answer: MultipleChoiceInputValue }>
		initialInputValues={initialInputValues} interpretInputValue={multipleChoiceInputValueAdapter.interpret} onSubmit={onSubmit}>
		{feedback ? <FeedbackProvider snapshot={feedback}>{field}</FeedbackProvider> : field}
		<button type="submit">Submit</button>
	</Form>)
	return onSubmit
}

afterEach(cleanup)

describe('MultipleChoiceInput', () => {
	it('submits the original index from a mapped list through a clickable option label', async () => {
		const onSubmit = renderChoice({ mapping: [2, 0], 'aria-label': 'Pick a number' })
		const [third, first] = screen.getAllByRole<HTMLInputElement>('radio')
		expect(third).toBe(screen.getByRole('radio', { name: 'Third' }))
		expect(first).toBe(screen.getByRole('radio', { name: 'First' }))
		expect(getComputedStyle(screen.getByRole('radiogroup', { name: 'Pick a number' })).width).toBe('100%')
		const optionText = screen.getByText('Third')
		expect(getComputedStyle(optionText.closest('label')!).userSelect).toBe('none')
		fireEvent.click(optionText)
		expect(third.checked).toBe(true)
		fireEvent.click(third)
		expect(third.checked).toBe(false)
		fireEvent.click(optionText)
		expect(third.checked).toBe(true)

		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
			inputValues: { answer: { type: 'MultipleChoice', value: 2 } },
			domainValues: { answer: 2 },
		})))
	})

	it('restores saved checkbox selections and submits an array after toggling them', async () => {
		const onSubmit = renderChoice({ multiple: true }, [2])
		const third = screen.getByRole<HTMLInputElement>('checkbox', { name: 'Third' })
		expect(third.checked).toBe(true)
		fireEvent.click(screen.getByRole('checkbox', { name: 'First' }))
		fireEvent.click(third)
		expect(third.checked).toBe(false)

		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ domainValues: { answer: [0] } })))
	})

	it('validates an empty required selection and links the message to the group', async () => {
		const onSubmit = renderChoice()
		const option = screen.getByText('First')
		fireEvent.click(option)
		fireEvent.click(option)
		expect(screen.getByRole<HTMLInputElement>('radio', { name: 'First' }).checked).toBe(false)
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		const alert = await screen.findByRole('alert')
		expect(alert.textContent).toBe('Select an option.')
		expect(alert.classList.contains('MuiAlert-colorWarning')).toBe(true)
		const group = screen.getByRole('radiogroup', { name: 'Answer choices', description: 'Select an option.' })
		expect(group.getAttribute('aria-invalid')).toBe('true')
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it.each([false, true])('accepts empty optional selections with multiple=%s', async multiple => {
		const onSubmit = renderChoice({ multiple, required: false })
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
			inputValues: { answer: { type: 'MultipleChoice', value: [] } },
			domainValues: { answer: [] },
		})))
		expect(screen.queryByText('Select an option.')).toBeNull()
	})

	it('rejects a saved selection outside the available mapping', async () => {
		const onSubmit = renderChoice({ mapping: [2, 0] }, 1)
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await screen.findByText('Select from the available options.')
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it.each(['readOnly', 'disabled'] as const)('leaves a %s selection visible and locked', mode => {
		renderChoice({ [mode]: true }, 1)
		const second = screen.getByRole<HTMLInputElement>('radio', { name: 'Second' })
		const first = screen.getByRole<HTMLInputElement>('radio', { name: 'First' })
		expect(first.disabled).toBe(true)
		expect(second.disabled).toBe(true)
		expect(second.checked).toBe(true)
	})

	it('shows feedback against the graded selection and original option index', () => {
		renderChoice({ mapping: [2, 0] }, 2, {
			inputValues: { answer: { type: 'MultipleChoice', value: 2 } },
			feedback: { answer: {
				correct: false,
				message: 'Try another option.',
				subfields: {
					0: { correct: true, message: 'This option is correct.' },
					2: { correct: false, message: 'This option is incorrect.' },
				},
			} },
		})
		expect(screen.getByRole('radio', { description: 'This option is incorrect.' })).toBeTruthy()
		expect(screen.getByRole<HTMLInputElement>('radio', { description: 'This option is correct.' }).checked).toBe(false)
		const alert = screen.getByRole('alert')
		expect(alert.textContent).toBe('Try another option.')
		expect(alert.classList.contains('MuiAlert-colorError')).toBe(true)
		expect(alert.contains(screen.getByText('This option is incorrect.'))).toBe(false)
		fireEvent.click(screen.getByText('First'))
		expect(screen.queryByText('This option is incorrect.')).toBeNull()
		expect(screen.queryByText('This option is correct.')).toBeNull()
		expect(screen.queryByText('Try another option.')).toBeNull()
	})
})
