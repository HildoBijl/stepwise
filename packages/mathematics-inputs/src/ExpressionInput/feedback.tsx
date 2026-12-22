import type { ReactNode } from 'react'

import { deserializeExpression, isSerializedExpression } from '@step-wise/cas'
import { CountingWord, Translation } from '@step-wise/i18n'
import { type FeedbackMessage, type FeedbackPresentation, resolveFeedbackMessage } from '@step-wise/input-components'
import { M } from '@step-wise/math-display'
import type { ExpressionNoteCode, FieldGradeReport, GradingNote } from '@step-wise/mathematics-grading'

import { expressionMessages } from '../translationScopes.ts'

const address = { ...expressionMessages, group: ['expression', 'feedback'] } as const

function isValidIndex(index: unknown): index is number {
	return typeof index === 'number' && index >= 0 && Number.isSafeInteger(index + 1)
}

// Every standard expression note has a message. The report supplies any details.
const messages = {
	notNumeric: <Translation {...address} id="notNumeric">Try giving a numerical value here.</Translation>,
	notInteger: <Translation {...address} id="notInteger">Your answer should be a whole number.</Translation>,
	notPolynomial: <Translation {...address} id="notPolynomial">Try writing your answer as a polynomial.</Translation>,
	notRational: <Translation {...address} id="notRational">Try writing a rational expression, using polynomials and division.</Translation>,
	noSum: <Translation {...address} id="noSum">An addition or subtraction of terms is expected here.</Translation>,
	noProduct: <Translation {...address} id="noProduct">Try writing your answer as a product of factors.</Translation>,
	noFraction: <Translation {...address} id="noFraction">Try writing your answer as a single fraction.</Translation>,
	noPower: <Translation {...address} id="noPower">Try writing your answer as a power.</Translation>,
	noRoot: <Translation {...address} id="noRoot">Try writing your answer as a root.</Translation>,
	noLogarithm: <Translation {...address} id="noLogarithm">Try writing your answer as a logarithm.</Translation>,
	hasFloat: <Translation {...address} id="hasFloat">Try writing your answer without decimal numbers.</Translation>,
	hasSum: <Translation {...address} id="hasSum">This expression still contains a sum or difference. Try rewriting it.</Translation>,
	hasVariable: data => typeof data.variable === 'string' && data.variable.length > 0
		? <Translation {...address} id="hasVariable">Your answer still contains {{ variable: data.variable }}. Try eliminating this variable.</Translation>
		: <Translation {...address} id="hasVariableWithoutName">Your answer still contains a variable that should be eliminated.</Translation>,
	hasFraction: <Translation {...address} id="hasFraction">There is still a fraction in your answer. Try removing it.</Translation>,
	hasFractionWithinFraction: <Translation {...address} id="hasFractionWithinFraction">There is a fraction within a fraction. Try simplifying this further.</Translation>,
	hasSumWithinFraction: <Translation {...address} id="hasSumWithinFraction">There is a sum in a numerator. Try separating the fraction into individual terms.</Translation>,
	fractionNumeratorHasSumWithinProduct: <Translation {...address} id="fractionNumeratorHasSumWithinProduct">There are still brackets in a numerator that can be expanded.</Translation>,
	unsimplifiedFractionNumbers: <Translation {...address} id="unsimplifiedFractionNumbers">You can simplify the numbers in the fraction further. Look for a common divisor.</Translation>,
	unsimplifiedFractionFactors: <Translation {...address} id="unsimplifiedFractionFactors">There are still factors you can cancel in the numerator and denominator.</Translation>,
	unsimplifiedFraction: <Translation {...address} id="unsimplifiedFraction">You can simplify the fraction further. Look for numbers or factors that can be canceled.</Translation>,
	hasVariableInDenominator: data => typeof data.variable === 'string' && data.variable.length > 0
		? <Translation {...address} id="hasVariableInDenominator">Your answer still has {{ variable: data.variable }} in a denominator. Try removing it from the denominator.</Translation>
		: <Translation {...address} id="hasVariableInDenominatorWithoutName">There is still a variable in a denominator that should be removed from it.</Translation>,
	hasPower: <Translation {...address} id="hasPower">Your answer still contains a power. Try rewriting it without powers.</Translation>,
	hasNegativeExponent: data => isSerializedExpression(data.expression)
		? <Translation {...address} id="hasNegativeExponent">The power <M>{deserializeExpression(data.expression)}</M> has a negative exponent. Try rewriting it with a non-negative exponent.</Translation>
		: <Translation {...address} id="hasNegativeExponentWithoutPower">There is still a negative exponent. Try rewriting the power with a non-negative exponent.</Translation>,
	hasProductWithinPowerBase: <Translation {...address} id="hasProductWithinPowerBase">The base of a power is still a product. Try applying the power to its factors.</Translation>,
	hasPowerWithinPowerBase: <Translation {...address} id="hasPowerWithinPowerBase">There is a power within a power. Try combining the exponents.</Translation>,
	hasUnexpandedPowerBase: <Translation {...address} id="hasUnexpandedPowerBase">There are still brackets at a power that can be worked out using the power rules.</Translation>,
	hasSumWithinPowerBase: <Translation {...address} id="hasSumWithinPowerBase">The base of a power contains a sum. Try expanding this power.</Translation>,
	unsimplifiedPowerMerging: <Translation {...address} id="unsimplifiedPowerMerging">There are still factors that can be combined into a single power.</Translation>,
	originalExpression: <Translation {...address} id="originalExpression">This is still the original expression. Try rewriting it.</Translation>,
	hasSumWithinProduct: <Translation {...address} id="hasSumWithinProduct">There are still brackets that can be expanded.</Translation>,
	hasSumWithinMinus: <Translation {...address} id="hasSumWithinMinus">There is still a sum or difference preceded by a minus sign. Try removing the brackets.</Translation>,
	hasSimilarTerms: <Translation {...address} id="hasSimilarTerms">There are still like terms you can combine.</Translation>,
	hasUnmergedProductNumbers: <Translation {...address} id="hasUnmergedProductNumbers">There are still numerical factors in a product that you can multiply together.</Translation>,
	hasNumberSimplifications: <Translation {...address} id="hasNumberSimplifications">You can still simplify the numbers in your answer.</Translation>,
	unsimplifiedExpression: <Translation {...address} id="unsimplifiedExpression">Your expression can be simplified further.</Translation>,
	wrongNumberOfSumTerms: data => typeof data.actual === 'number' && typeof data.expected === 'number'
		? <Translation {...address} id="wrongNumberOfSumTerms">Your sum has {{ actual: data.actual }} terms. We expected {{ expected: data.expected }}. Check how you grouped the terms.</Translation>
		: <Translation {...address} id="wrongNumberOfSumTermsWithoutCount">Check the number of terms in your sum.</Translation>,
	incorrectSumTerm: data => isValidIndex(data.index)
		? <Translation {...address} id="incorrectSumTerm">There seems to be an error in the <CountingWord ordinal allowMissingProvider>{data.index + 1}</CountingWord> term of your sum.</Translation>
		: <Translation {...address} id="incorrectSumTermWithoutIndex">One of the terms in your sum seems to be incorrect.</Translation>,
	unsimplifiedSumTerm: data => isValidIndex(data.index)
		? <Translation {...address} id="unsimplifiedSumTerm">You can still simplify the <CountingWord ordinal allowMissingProvider>{data.index + 1}</CountingWord> term of your sum.</Translation>
		: <Translation {...address} id="unsimplifiedSumTermWithoutIndex">One of the terms in your sum can be simplified further.</Translation>,
	wrongNumberOfProductFactors: data => typeof data.actual === 'number' && typeof data.expected === 'number'
		? <Translation {...address} id="wrongNumberOfProductFactors">Your product has {{ actual: data.actual }} factors. We expected {{ expected: data.expected }}. Check how you grouped the factors.</Translation>
		: <Translation {...address} id="wrongNumberOfProductFactorsWithoutCount">Check the number of factors in your product.</Translation>,
	incorrectProductFactor: data => isValidIndex(data.index)
		? <Translation {...address} id="incorrectProductFactor">There seems to be an error in the <CountingWord ordinal allowMissingProvider>{data.index + 1}</CountingWord> factor of your product.</Translation>
		: <Translation {...address} id="incorrectProductFactorWithoutIndex">One of the factors in your product seems to be incorrect.</Translation>,
	unsimplifiedProductFactor: data => isValidIndex(data.index)
		? <Translation {...address} id="unsimplifiedProductFactor">You can still simplify the <CountingWord ordinal allowMissingProvider>{data.index + 1}</CountingWord> factor of your product.</Translation>
		: <Translation {...address} id="unsimplifiedProductFactorWithoutIndex">One of the factors in your product can be simplified further.</Translation>,
	invertedFraction: <Translation {...address} id="invertedFraction">It looks like you have turned the fraction upside down. Check what you are dividing by.</Translation>,
	incorrectNumerator: <Translation {...address} id="incorrectNumerator">There seems to be an error in the numerator of your fraction.</Translation>,
	incorrectDenominator: <Translation {...address} id="incorrectDenominator">There seems to be an error in the denominator of your fraction.</Translation>,
	incorrectFraction: <Translation {...address} id="incorrectFraction">Check both the numerator and denominator of your fraction.</Translation>,
	constantMultiple: <Translation {...address} id="constantMultiple">Your answer differs from the expected answer by a constant factor. Check your multiplications and divisions.</Translation>,
	wrongSign: <Translation {...address} id="wrongSign">It looks like your answer has the wrong sign. Check your pluses and minuses.</Translation>,
	equivalentExpression: <Translation {...address} id="equivalentExpression">Your expression is mathematically equivalent to the expected answer. Try writing it in the required form.</Translation>,
	nonEquivalentExpression: <Translation {...address} id="nonEquivalentExpression">Your expression is not equivalent to the expected answer. Take another look at your steps.</Translation>,
	tooHigh: <Translation {...address} id="tooHigh">The value of your expression is too large.</Translation>,
	tooLow: <Translation {...address} id="tooLow">The value of your expression is too small.</Translation>,
} satisfies Record<ExpressionNoteCode, FeedbackMessage>

export function getExpressionFeedbackMessage(note: GradingNote | undefined): ReactNode {
	return resolveFeedbackMessage(messages, note?.code, note?.data)
}

export function getExpressionFeedback(report: FieldGradeReport): FeedbackPresentation | undefined {
	const message = getExpressionFeedbackMessage(report.note)
	return message === undefined ? undefined : { message }
}
