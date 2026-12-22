// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { FormFieldDefinition } from '../fields/index.ts'

import { Form } from './Form.tsx'
import { FormSection } from './FormSection.tsx'
import { useFormField } from './useFormField.ts'

type TestInputValue = { type: 'Test', value: string }
type TestInputState = { value: string }
type InputValues = { answer: TestInputValue }
type DomainValues = { answer: number }

const definition: FormFieldDefinition<TestInputState, TestInputValue, number, InputValues, DomainValues> = {
	defaultInputValue: { type: 'Test', value: '' },
	normalizeInput: state => ({ type: 'Test', value: state.value }),
	hydrateInput: value => ({ value: value.value }),
}

function AnswerField({ id = 'answer', label = 'Answer', readOnly = false, displayOnly = false }: { id?: string, label?: string, readOnly?: boolean, displayOnly?: boolean }) {
	const field = useFormField(id, definition, { readOnly, displayOnly })
	return <input aria-label={label} value={field.inputState.value} data-display-only={field.displayOnly || undefined} readOnly={field.readOnly} onChange={event => field.setInputState({ value: event.target.value })} />
}

const interpretInputValue = (inputValue: TestInputValue) => Number(inputValue.value)

afterEach(cleanup)

describe('Form', () => {
	it('inherits display-only mode and treats displayed fields as read-only', () => {
		const onSubmit = vi.fn()
		const example = (displayOnly: boolean) => <Form<InputValues, DomainValues> displayOnly={displayOnly} interpretInputValue={interpretInputValue} onSubmit={onSubmit}>
			<AnswerField />
			<AnswerField id="field" label="Displayed field" displayOnly />
			<FormSection displayOnly>
				<FormSection displayOnly={false}>
					<AnswerField id="section" label="Displayed section" />
				</FormSection>
			</FormSection>
		</Form>
		const { rerender } = render(example(false))
		const answer = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		expect(answer.hasAttribute('data-display-only')).toBe(false)
		for (const name of ['Displayed field', 'Displayed section']) {
			const field = screen.getByRole<HTMLInputElement>('textbox', { name })
			expect(field.hasAttribute('data-display-only')).toBe(true)
			expect(field.readOnly).toBe(true)
		}
		rerender(example(true))
		expect(answer.hasAttribute('data-display-only')).toBe(true)
		expect(answer.readOnly).toBe(true)
	})

	it('inherits read-only settings from the form, nested sections, and the field', () => {
		const onSubmit = vi.fn()
		const example = (readOnly: boolean) => <Form<InputValues, DomainValues> readOnly={readOnly} interpretInputValue={interpretInputValue} onSubmit={onSubmit}>
			<AnswerField />
			<AnswerField id="field" label="Locked field" readOnly />
			<FormSection sectionId="previous" readOnly>
				<FormSection readOnly={false}>
					<AnswerField id="previous" label="Locked section" />
				</FormSection>
			</FormSection>
		</Form>
		const { rerender } = render(example(false))
		const answer = screen.getByRole<HTMLInputElement>('textbox', { name: 'Answer' })
		expect(answer.readOnly).toBe(false)
		expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Locked field' }).readOnly).toBe(true)
		expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Locked section' }).readOnly).toBe(true)
		fireEvent.change(answer, { target: { value: '3' } })

		rerender(example(true))
		expect(answer.readOnly).toBe(true)
		expect(answer.value).toBe('3')
		rerender(example(false))
		expect(answer.readOnly).toBe(false)
	})

	it('creates its store and validates before native form submission', async () => {
		const onSubmit = vi.fn()
		render(
			<Form<InputValues, DomainValues>
				initialInputValues={{ answer: { type: 'Test', value: '2' } }}
				interpretInputValue={interpretInputValue}
				onSubmit={onSubmit}
			>
				<AnswerField />
				<button type="submit">Submit</button>
			</Form>,
		)

		fireEvent.change(screen.getByLabelText('Answer'), { target: { value: '3' } })
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

		await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
			inputValues: { answer: { type: 'Test', value: '3' } },
			domainValues: { answer: 3 },
		})))
	})

	it('uses the current submission sections for native form submission', async () => {
		const onSubmit = vi.fn()
		const example = (submissionSections: readonly string[]) => <Form<InputValues, DomainValues> submissionSections={submissionSections} interpretInputValue={interpretInputValue} onSubmit={onSubmit}>
			<FormSection sectionId="step1"><AnswerField /></FormSection>
			<FormSection sectionId="step2"><AnswerField id="other" label="Other answer" /></FormSection>
			<input required aria-label="Unselected native input" />
			<button type="submit">Submit</button>
		</Form>
		const { rerender } = render(example(['step1']))
		fireEvent.change(screen.getByLabelText('Answer'), { target: { value: '2' } })
		fireEvent.change(screen.getByLabelText('Other answer'), { target: { value: '3' } })
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))
		await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ inputValues: { answer: { type: 'Test', value: '2' } }, domainValues: { answer: 2 }, validationReports: {} }))

		rerender(example(['step2']))
		const form = screen.getByRole<HTMLInputElement>('textbox', { name: 'Other answer' }).form!
		act(() => form.requestSubmit())
		await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2))
		expect(onSubmit).toHaveBeenLastCalledWith({ inputValues: { other: { type: 'Test', value: '3' } }, domainValues: { other: 3 }, validationReports: {} })
	})

	it('applies changed initial values according to the selected policy', () => {
		const onSubmit = vi.fn()
		const { rerender } = render(
			<Form<InputValues, DomainValues>
				initialInputValues={{ answer: { type: 'Test', value: '1' } }}
				interpretInputValue={interpretInputValue}
				onSubmit={onSubmit}
			>
				<AnswerField />
			</Form>,
		)
		const input = screen.getByLabelText('Answer')

		rerender(
			<Form<InputValues, DomainValues>
				initialInputValues={{ answer: { type: 'Test', value: '2' } }}
				interpretInputValue={interpretInputValue}
				onSubmit={onSubmit}
			>
				<AnswerField />
			</Form>,
		)
		expect((input as HTMLInputElement).value).toBe('2')

		fireEvent.change(input, { target: { value: 'edited' } })
		rerender(
			<Form<InputValues, DomainValues>
				initialInputValues={{ answer: { type: 'Test', value: '3' } }}
				interpretInputValue={interpretInputValue}
				onSubmit={onSubmit}
			>
				<AnswerField />
			</Form>,
		)
		expect((input as HTMLInputElement).value).toBe('edited')
	})

	it('uses the latest submission callback without recreating the store', async () => {
		const firstSubmit = vi.fn()
		const secondSubmit = vi.fn()
		const { rerender } = render(
			<Form<InputValues, DomainValues> interpretInputValue={interpretInputValue} onSubmit={firstSubmit}>
				<AnswerField />
				<button type="submit">Submit</button>
			</Form>,
		)

		rerender(
			<Form<InputValues, DomainValues> interpretInputValue={interpretInputValue} onSubmit={secondSubmit}>
				<AnswerField />
				<button type="submit">Submit</button>
			</Form>,
		)
		fireEvent.click(screen.getByRole('button', { name: 'Submit' }))

		await waitFor(() => expect(secondSubmit).toHaveBeenCalledOnce())
		expect(firstSubmit).not.toHaveBeenCalled()
	})
})
