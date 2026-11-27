// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { type FormFieldDefinition, Form } from '@step-wise/form'

import { useInputFieldContext } from './context.ts'
import { InputField } from './InputField.tsx'

const definition: FormFieldDefinition<string, string, string> = {
	defaultInputValue: '',
	normalizeInput: text => text.trim(),
	hydrateInput: value => value,
	validateDomainValue: ({ domainValue }) => domainValue
		? { valid: true }
		: { valid: false, feedback: 'Enter an answer.' },
}

function ValidationMessage() {
	const { validationState } = useInputFieldContext()
	return validationState.status === 'invalid' ? <span>{validationState.feedback}</span> : null
}

afterEach(cleanup)

describe('InputField', () => {
	it('connects the editor and validation feedback to the form', async () => {
		const onSubmit = vi.fn()
		render(<Form interpretInputValue={inputValue => inputValue} onSubmit={onSubmit}>
			<InputField fieldId="answer" definition={definition}>
				{field => <>
					<input aria-label="Answer" value={field.inputState} onChange={event => field.setInputState(event.target.value)} />
					<ValidationMessage />
				</>}
			</InputField>
			<button type="submit">Submit</button>
		</Form>)

		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await screen.findByText('Enter an answer.')
		expect(onSubmit).not.toHaveBeenCalled()

		fireEvent.change(screen.getByLabelText('Answer'), { target: { value: ' 42 ' } })
		expect(screen.queryByText('Enter an answer.')).toBeNull()
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ inputValues: { answer: '42' } })))
	})

	it('shares field identity and presentation flags with descendants', () => {
		function Status() {
			const { fieldId, readOnly, disabled } = useInputFieldContext()
			return <span>{fieldId} {String(readOnly)} {String(disabled)}</span>
		}

		render(<Form interpretInputValue={inputValue => inputValue} onSubmit={() => {}}>
			<InputField fieldId="answer" definition={definition} readOnly disabled>
				<Status />
			</InputField>
		</Form>)

		expect(screen.getByText('answer true true')).toBeTruthy()
	})
})
