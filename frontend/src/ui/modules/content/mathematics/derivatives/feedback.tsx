import { FeedbackTranslation } from '@step-wise/input-exercise-components'
import type { FieldGradeReport } from '@step-wise/grading'

type FeedbackData = { fieldReport: FieldGradeReport }

export function checkConstantMultiple({ fieldReport }: FeedbackData) {
	if (fieldReport.note?.code === 'constantMultiple') return <FeedbackTranslation id="constantFactor" shared>You are off by a constant multiplier. Check the factor in front of the function.</FeedbackTranslation>
}

export function checkFunctionSplit({ fieldReport }: FeedbackData) {
	switch (fieldReport.note?.code) {
		case 'splitTooComplex': return <FeedbackTranslation id="splitTooComplex" shared>Your functions combine to give the original function, but they do not make differentiation easier.</FeedbackTranslation>
		case 'splitMismatch': return <FeedbackTranslation id="splitMismatch" shared>This is a possible function, but it does not combine with the other function to give the original function.</FeedbackTranslation>
		case 'incorrectSplitFunction': return fieldReport.correct ? undefined : <FeedbackTranslation id="incorrectSplitFunction" shared>Check whether this function really is part of the original function.</FeedbackTranslation>
	}
}

export function checkElementaryDerivative({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkElementaryDerivative" shared>Check the table of elementary derivatives.</FeedbackTranslation>
}

export function checkProductRule({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkProductRule" shared>Check whether you applied the product rule correctly.</FeedbackTranslation>
}

export function checkQuotientRule({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkQuotientRule" shared>Check whether you applied the quotient rule correctly.</FeedbackTranslation>
}

export function checkChainRule({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkChainRule" shared>Check whether you applied the chain rule correctly.</FeedbackTranslation>
}

export function checkDerivative({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkDerivative" shared>Check whether you applied the appropriate differentiation rules correctly.</FeedbackTranslation>
}

export function checkNumerator({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkNumerator" shared>Check the expression in the numerator of the fraction.</FeedbackTranslation>
}

export function checkDenominator({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkDenominator" shared>Check the expression in the denominator of the fraction.</FeedbackTranslation>
}

export function checkOuterFunction({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkOuterFunction" shared>The outer function contains the last operation you perform when calculating the original function.</FeedbackTranslation>
}

export function checkInnerFunction({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkInnerFunction" shared>The inner function is what you substitute into the outer function.</FeedbackTranslation>
}

export function checkBasicFunction({ fieldReport }: FeedbackData) {
	if (!fieldReport.correct) return <FeedbackTranslation id="checkBasicFunction" shared>Check which elementary function you need to substitute to obtain the original function.</FeedbackTranslation>
}

export function methodFeedback({ index, optionCorrect }: { index: number, optionCorrect: boolean }) {
	switch (index) {
		case 0: return optionCorrect ? <FeedbackTranslation id="productRuleCorrect" shared>Indeed, the last operation is a multiplication.</FeedbackTranslation> : <FeedbackTranslation id="productRuleIncorrect" shared>Check whether the last operation really multiplies two functions of the variable.</FeedbackTranslation>
		case 1: return optionCorrect ? <FeedbackTranslation id="quotientRuleCorrect" shared>Indeed, the last operation is a division.</FeedbackTranslation> : <FeedbackTranslation id="quotientRuleIncorrect" shared>Check whether the last operation really divides two functions of the variable.</FeedbackTranslation>
		case 2: return optionCorrect ? <FeedbackTranslation id="chainRuleCorrect" shared>Indeed, the last operation applies a function to another function of the variable.</FeedbackTranslation> : <FeedbackTranslation id="chainRuleIncorrect" shared>Check whether the last operation really applies a function to another function of the variable.</FeedbackTranslation>
	}
}
