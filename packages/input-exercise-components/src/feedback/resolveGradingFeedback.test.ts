import { expect, it, vi } from 'vitest'

import type { FieldGradeReport, InputExerciseReport } from '@step-wise/input-exercises'

import { resolveGradingFeedback } from './resolveGradingFeedback.ts'

const values = { ans: { type: 'Integer', value: '12' } }
const incorrect: InputExerciseReport = { ans: { correct: false, issue: { code: 'tooLow' } } }
const advisory: InputExerciseReport = { ans: { correct: true, advisory: { code: 'exampleAdvisory' } } }

it('runs custom checks before type feedback and stops at the first message', () => {
	const typeFeedback = vi.fn(() => ({ message: 'Standard' }))
	const fallback = vi.fn(() => 'Fallback')
	const unused = vi.fn(() => 'Unused')
	const options = {
		types: { Integer: typeFeedback },
		fields: { ans: { checks: [() => undefined, () => 'Custom', unused], fallbackChecks: [fallback] } },
	}
	expect(resolveGradingFeedback(values, incorrect, options, {}).feedback.ans).toEqual({ correct: false, message: 'Custom' })
	expect(typeFeedback).not.toHaveBeenCalled()
	expect(fallback).not.toHaveBeenCalled()
	expect(unused).not.toHaveBeenCalled()
})

it('tries fallback checks after type feedback and preserves the advisory verdict', () => {
	const fallback = vi.fn(({ fieldReport }: { fieldReport: FieldGradeReport }) => fieldReport.correct && fieldReport.advisory?.code === 'exampleAdvisory' ? 'Additional hint' : undefined)
	const options = { fields: { ans: { fallbackChecks: [fallback] } } }
	const standard = resolveGradingFeedback<object>(values, incorrect, options, {}).feedback.ans
	expect(standard?.correct).toBe(false)
	expect(standard?.message).toBeTruthy()
	expect(fallback).not.toHaveBeenCalled()
	expect(resolveGradingFeedback<object>(values, advisory, options, {}).feedback.ans).toEqual({ correct: true, message: 'Additional hint' })
	expect(fallback).toHaveBeenCalledOnce()
})

it('supports additional types with subfield feedback without check data', () => {
	const options = {
		types: { Example: () => ({ subfields: { part: { correct: false } } }) },
		fields: { ans: [vi.fn(() => 'Custom')] },
	}
	const inputValues = { ans: { type: 'Example', value: '12' } }
	expect(resolveGradingFeedback(inputValues, incorrect, options).feedback.ans).toEqual({ correct: false, subfields: { part: { correct: false } } })
	expect(options.fields.ans[0]).not.toHaveBeenCalled()
})

it('accepts a check array as shorthand and keeps checks separate for each field', () => {
	const data = { ans: values.ans, other: values.ans }
	const report = { ans: incorrect.ans, other: incorrect.ans }
	const options = { fields: { ans: [() => 'First field'], other: { checks: [() => 'Second field'] } } }
	expect(resolveGradingFeedback(data, report, options, {}).feedback).toEqual({
		ans: { correct: false, message: 'First field' },
		other: { correct: false, message: 'Second field' },
	})
})
