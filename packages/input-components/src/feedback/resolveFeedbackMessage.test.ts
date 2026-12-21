import { expect, it } from 'vitest'

import { type FeedbackMessage } from './types.ts'
import { resolveFeedbackMessage } from './resolveFeedbackMessage.ts'

it('resolves static and data-dependent messages', () => {
	const messages = {
		static: 'Try again.',
		dynamic: data => `Check term ${data.index}.`,
		optionalData: data => data.index === undefined ? 'Check your terms.' : 'Check a specific term.',
	} satisfies Record<string, FeedbackMessage>
	expect(resolveFeedbackMessage(messages, 'static')).toBe('Try again.')
	expect(resolveFeedbackMessage(messages, 'dynamic', { index: 2 })).toBe('Check term 2.')
	expect(resolveFeedbackMessage(messages, 'optionalData')).toBe('Check your terms.')
})

it('returns no message for missing, unknown or inherited codes', () => {
	const messages = { known: 'A hint.' }
	expect(resolveFeedbackMessage(messages, undefined)).toBeUndefined()
	expect(resolveFeedbackMessage(messages, 'custom')).toBeUndefined()
	expect(resolveFeedbackMessage(messages, 'toString')).toBeUndefined()
})
