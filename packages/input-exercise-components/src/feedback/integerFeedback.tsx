import { Translation } from '@step-wise/i18n'
import type { FieldGradingFeedback } from '@step-wise/input-components'

import { sharedAddress } from '../presentation/index.ts'

// Define feedback messages.
const numericAddress = { ...sharedAddress, group: ['shared', 'feedback', 'numeric'] } as const
const numericMessages = {
	tooLarge: <Translation {...numericAddress} id="positiveTooLarge">Your answer is too large.</Translation>,
	tooSmall: <Translation {...numericAddress} id="positiveTooSmall">Your answer is too small.</Translation>,
	negativeTooLarge: <Translation {...numericAddress} id="negativeTooLarge">Your answer is (magnitude-based) too small. We expected something even more negative.</Translation>,
	negativeTooSmall: <Translation {...numericAddress} id="negativeTooSmall">Your answer is (magnitude-based) too large. We expected something closer to zero.</Translation>,
}

// Determine the right feedback to show.
export function getIntegerFeedback(answer: unknown, report: unknown): FieldGradingFeedback | undefined {
	// Don't give feedback on invalid input.
	if (typeof answer !== 'number' || !Number.isInteger(answer)) return undefined
	if (!report || typeof report !== 'object' || !('correct' in report) || report.correct !== false || !('compare' in report)) return undefined

	// On a correct answer, do nothing.
	const { compare } = report
	if (compare !== 1 && compare !== -1) return undefined

	// Determine the right message to show, based on the signs.
	const message = answer < 0
		? (compare === 1 ? numericMessages.negativeTooLarge : numericMessages.negativeTooSmall)
		: (compare === 1 ? numericMessages.tooLarge : numericMessages.tooSmall)
	return { correct: false, message }
}
