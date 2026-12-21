import type { ReactNode } from 'react'

import type { PlainDataObject } from '@step-wise/js-utils'

import type { FeedbackMessage } from './types.ts'

// Use a grading code to select the message without rerunning any grading checks.
export function resolveFeedbackMessage(messages: Readonly<Record<string, FeedbackMessage>>, code: string | undefined, data: Readonly<PlainDataObject> = {}): ReactNode {
	if (!code || !Object.hasOwn(messages, code)) return
	const message = messages[code]
	return typeof message === 'function' ? message(data) : message
}
