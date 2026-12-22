// @vitest-environment jsdom

import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { I18nProvider } from '../../context/I18nProvider.tsx'

import { CountingWord } from './CountingWord.tsx'

describe('CountingWord', () => {
	it('renders small cardinal and ordinal values as English words', () => {
		const { container } = render(<I18nProvider locale="en" sourceLocale="en">
			<CountingWord value={3} /> <CountingWord ordinal>{12}</CountingWord>
		</I18nProvider>)
		expect(container.textContent).toBe('three twelfth')
	})

	it('uses numeric notation and ordinal rules for larger values', () => {
		const { container } = render(<I18nProvider locale="en" sourceLocale="en">
			<CountingWord value={30} /> <CountingWord value={1000} ordinal /> <CountingWord value={44} /> <CountingWord value={22} ordinal /> <CountingWord value={113} ordinal />
		</I18nProvider>)
		expect(container.textContent).toBe('thirty thousandth 44 22nd 113th')
	})

	it('can render English counting words without an i18n provider', () => {
		const { container } = render(<><CountingWord ordinal allowMissingProvider>{2}</CountingWord> <CountingWord ordinal allowMissingProvider>{21}</CountingWord></>)
		expect(container.textContent).toBe('second 21st')
	})

	it('rejects values that cannot be counted', () => {
		expect(() => render(<I18nProvider locale="en" sourceLocale="en"><CountingWord value={1.5} /></I18nProvider>)).toThrow('non-negative safe integer')
	})
})
