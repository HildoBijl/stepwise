import { Translation } from '@step-wise/i18n'
import { type FeedbackMessage, type FeedbackPresentation, resolveFeedbackMessage } from '@step-wise/input-components'
import type { FieldGradeReport, PrecisionNumberAdvisoryCode, PrecisionNumberIssueCode } from '@step-wise/physics-grading'

const address = { folder: ['packages', 'inputs'], catalog: 'physics', group: ['precisionNumber', 'feedback'], allowMissingProvider: true } as const

// Define standard messages.
const issues = {
	wrongSign: <Translation {...address} id="wrongSign">You haven't used the right sign. Check your pluses and minuses.</Translation>,
	nearby: <Translation {...address} id="nearby">You're very close! Check for accuracy and rounding errors.</Translation>,
	notZeroNegative: <Translation {...address} id="notZeroNegative">Zero is sadly wrong. We do expect a (possibly negative) number here.</Translation>,
	notZeroPositive: <Translation {...address} id="notZeroPositive">Zero is sadly wrong. We do expect a number here.</Translation>,
	tooHigh: <Translation {...address} id="tooHigh">Your answer is too large.</Translation>,
	tooLow: <Translation {...address} id="tooLow">Your answer is too small.</Translation>,
	negativeTooHigh: <Translation {...address} id="negativeTooHigh">Your answer is (magnitude-based) too small. We expected something even more negative.</Translation>,
	negativeTooLow: <Translation {...address} id="negativeTooLow">Your answer is (magnitude-based) too large. We expected something closer to zero.</Translation>,
	tooManySignificantDigits: <Translation {...address} id="tooManySignificantDigits">You used too many significant digits.</Translation>,
	tooFewSignificantDigits: <Translation {...address} id="tooFewSignificantDigits">You used too few significant digits.</Translation>,
	tooLargePower: <Translation {...address} id="tooLargePower">The exponent you used is too large.</Translation>,
	tooSmallPower: <Translation {...address} id="tooSmallPower">The exponent you used is too small.</Translation>,
} satisfies Record<PrecisionNumberIssueCode, FeedbackMessage>
const advisories = {
	accuracyWarning: <Translation {...address} id="accuracyWarning">You're still within the margin, but this could be more accurate.</Translation>,
} satisfies Record<PrecisionNumberAdvisoryCode, FeedbackMessage>

// Set up the feedback function for this type.
export function getPrecisionNumberFeedback(report: FieldGradeReport): FeedbackPresentation | undefined {
	const { note } = report
	const message = resolveFeedbackMessage(report.correct ? advisories : issues, note?.code, note?.data)
	return message === undefined ? undefined : { message }
}
