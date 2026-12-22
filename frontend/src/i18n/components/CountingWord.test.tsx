// @vitest-environment jsdom

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CountingWord, I18nProvider } from '@step-wise/i18n'
import { mathematicsFeedbackTypes } from '@step-wise/mathematics-inputs'

import { loadCatalog } from '../loadCatalog.ts'

describe('CountingWord', () => {
	it('loads translated words and ordinal forms from the package Catalog', async () => {
		expect(await loadCatalog('nl', 'packages/i18n')).toBeTruthy()
		render(<I18nProvider locale="nl" sourceLocale="en" loadCatalog={loadCatalog}>
			<span><CountingWord value={12} /></span> <span><CountingWord value={22} ordinal /></span>
		</I18nProvider>)
		expect(await screen.findByText('twaalf')).toBeTruthy()
		expect(await screen.findByText('22e')).toBeTruthy()
	})

	it.each([
		['nl', 'Er lijkt een fout te zitten in de tweede term van je som.'],
		['de', 'Der zweite Term deiner Summe scheint fehlerhaft zu sein.'],
	])('renders localized ordinal feedback in %s', async (locale, message) => {
		const report = { correct: false, note: { code: 'incorrectSumTerm', data: { index: 1 } } }
		render(<I18nProvider locale={locale} sourceLocale="en" loadCatalog={loadCatalog}>
			<span>{mathematicsFeedbackTypes.Expression(report)?.message}</span>
		</I18nProvider>)
		expect(await screen.findByText(message)).toBeTruthy()
	})
})
