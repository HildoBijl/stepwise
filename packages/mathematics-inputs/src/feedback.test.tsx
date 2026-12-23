// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'

import { asEquation, asExpression } from '@step-wise/cas'
import { gradeEquation, gradeExpression, equationRequirements, expressionRequirements } from '@step-wise/mathematics-grading'

import { mathematicsFeedbackTypes } from './index.ts'

const { Expression: expressionFeedback, Equation: equationFeedback } = mathematicsFeedbackTypes

afterEach(cleanup)

it('uses the submitted term index and counts from an expression report', () => {
	const expected = asExpression('x+1')
	const report = gradeExpression(asExpression('x+2'), expected)
	const view = render(<>{expressionFeedback(report)?.message}</>)
	expect(view.container.textContent).toBe('There seems to be an error in the second term of your sum.')
	view.rerender(<>{expressionFeedback(gradeExpression(asExpression('x+2+3'), expected))?.message}</>)
	expect(screen.getByText('Your sum has 3 terms. We expected 2. Check how you grouped the terms.')).toBeTruthy()
})

it('handles requirements and note checks using the same message', () => {
	const answer = asExpression('4/6')
	const expected = asExpression('2/3')
	const checks = [expressionRequirements.simplifiedFractionNumbers]
	const incorrectReport = gradeExpression(answer, expected, { requirements: checks })
	const correctReport = gradeExpression(answer, expected, { noteChecks: checks })
	expect(incorrectReport.correct).toBe(false)
	expect(correctReport.correct).toBe(true)
	expect(expressionFeedback(incorrectReport)).toEqual(expressionFeedback(correctReport))
	render(<>{expressionFeedback(correctReport)?.message}</>)
	expect(screen.getByText('You can simplify the numbers in the fraction further. Look for a common divisor.')).toBeTruthy()
})

it('includes the variable and renders the affected power from a report', () => {
	const power = asExpression('x^(-2)')
	const variableReport = gradeExpression(power, power, { requirements: [expressionRequirements.noVariable('x')] })
	const view = render(<>{expressionFeedback(variableReport)?.message}</>)
	expect(screen.getByText('Your answer still contains x. Try eliminating this variable.')).toBeTruthy()
	const powerReport = gradeExpression(power, power, { requirements: [expressionRequirements.noNegativeExponents] })
	view.rerender(<>{expressionFeedback(powerReport)?.message}</>)
	expect(view.container.querySelector('.katex')).toBeTruthy()
	expect(view.container.textContent).toContain('has a negative exponent')
})

it('identifies the affected equation side when using expression feedback', () => {
	const expected = asEquation('x+1=2')
	const incorrectReport = gradeEquation(asEquation('x+2=2'), expected)
	const view = render(<>{equationFeedback(incorrectReport)?.message}</>)
	expect(view.container.textContent).toBe('Take another look at the left side of your equation. There seems to be an error in the second term of your sum.')
	const correctReport = gradeEquation(asEquation('3=2*(x+1)'), asEquation('3=2x+2'), { noteChecks: [equationRequirements.noUnexpandedBrackets] })
	expect(correctReport.correct).toBe(true)
	view.rerender(<>{equationFeedback(correctReport)?.message}</>)
	expect(view.container.textContent).toBe('Take another look at the right side of your equation. There are still brackets that can be expanded.')
})

it('distinguishes a correct side from a side that needs rewriting', () => {
	const expected = asEquation('x=2')
	const incorrect = gradeEquation(asEquation('x=3'), expected)
	const view = render(<>{equationFeedback(incorrect)?.message}</>)
	expect(view.container.textContent).toBe('The left side of your equation is correct. Take another look at the other side.')
	const unsimplified = gradeEquation(asEquation('x=1+1'), expected, { comparison: { allowSideSwitch: false } })
	view.rerender(<>{equationFeedback(unsimplified)?.message}</>)
	expect(view.container.textContent).toBe('The left side of your equation is correct. The other side is equivalent to what was expected, but still needs to be written in the required form.')
})

it.each([expressionFeedback, equationFeedback])('leaves bare verdicts and unknown codes to the exercise feedback resolver', feedback => {
	expect(feedback({ correct: true })).toBeUndefined()
	expect(feedback({ correct: false })).toBeUndefined()
	expect(feedback({ correct: false, note: { code: 'customIssue' } })).toBeUndefined()
	expect(feedback({ correct: true, note: { code: 'toString' } })).toBeUndefined()
})

it.each([
	['unsimplifiedSumTerm', 0, 'You can still simplify the first term of your sum.'],
	['incorrectProductFactor', 2, 'There seems to be an error in the third factor of your product.'],
	['unsimplifiedProductFactor', 20, 'You can still simplify the 21st factor of your product.'],
	['incorrectSumTerm', -1, 'One of the terms in your sum seems to be incorrect.'],
])('renders ordinal feedback for %s at index %s', (code, index, message) => {
	const { container } = render(<>{expressionFeedback({ correct: false, note: { code, data: { index } } })?.message}</>)
	expect(container.textContent).toBe(message)
})
