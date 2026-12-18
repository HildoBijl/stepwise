import type { FieldGradeReport } from '@step-wise/input-exercises'

import type { FeedbackChecks, FeedbackPresentation } from './types.ts'

// Run a field's checks in order and use the first applicable message.
export function runFeedbackChecks<TData>(checks: FeedbackChecks<TData> | undefined, data: TData | undefined, fieldReport: FieldGradeReport): FeedbackPresentation | undefined {
	if (!checks || data === undefined) return
	for (const check of checks) {
		const message = check({ ...data, fieldReport })
		if (message == null || typeof message === 'boolean') continue
		return { message }
	}
}
