import { expect, it, vi } from 'vitest'

import type { FieldGradeReport } from '@step-wise/grading'
import type { InputExerciseReport } from '@step-wise/input-exercises'

import { resolveGradingFeedback } from './resolveGradingFeedback.ts'
import type { FeedbackOptions } from './types.ts'

const values = { ans: { type: 'Integer', value: '12' } }
const incorrect: InputExerciseReport = { ans: { correct: false, note: { code: 'tooLow' } } }
const correctWithNote: InputExerciseReport = { ans: { correct: true, note: { code: 'correctNote' } } }
const unknownIncorrectNote: InputExerciseReport = { ans: { correct: false, note: { code: 'incorrectNote' } } }

it('runs custom checks before type feedback and stops at the first message', () => {
	const typeFeedback = vi.fn(() => ({ message: 'Standard' }))
	const fallback = vi.fn(() => 'Fallback')
	const unused = vi.fn(() => 'Unused')
	const options = {
		types: { Integer: typeFeedback },
		fields: { ans: { checks: [() => undefined, () => 'Custom', unused], fallbackChecks: [fallback] } },
	}
	expect(resolveGradingFeedback(values, incorrect, options, {}, true).feedback.ans).toEqual({ correct: false, message: 'Custom' })
	expect(typeFeedback).not.toHaveBeenCalled()
	expect(fallback).not.toHaveBeenCalled()
	expect(unused).not.toHaveBeenCalled()
})

it('tries fallback checks after type feedback and preserves the correct verdict', () => {
	const fallback = vi.fn(({ fieldReport }: { fieldReport: FieldGradeReport }) => fieldReport.correct && fieldReport.note?.code === 'correctNote' ? 'Additional hint' : undefined)
	const options = { fields: { ans: { fallbackChecks: [fallback] } } }
	const standard = resolveGradingFeedback<object>(values, incorrect, options, {}, true).feedback.ans
	expect(standard?.correct).toBe(false)
	expect(standard?.message).toBeTruthy()
	expect(fallback).not.toHaveBeenCalled()
	expect(resolveGradingFeedback<object>(values, correctWithNote, options, {}, true).feedback.ans).toEqual({ correct: true, message: 'Additional hint' })
	expect(fallback).toHaveBeenCalledOnce()
})

it('throws for unhandled note codes for both verdicts in strict mode', () => {
	expect(() => resolveGradingFeedback(values, unknownIncorrectNote, undefined, undefined, true)).toThrow('Unhandled grading note "incorrectNote" for field "ans" (input type "Integer").')
	expect(() => resolveGradingFeedback(values, correctWithNote, undefined, undefined, true)).toThrow('Unhandled grading note "correctNote" for field "ans" (input type "Integer").')
})

it('uses standard correctness feedback for unknown codes by default and bare verdicts in strict mode', () => {
	for (const report of [unknownIncorrectNote, correctWithNote]) {
		const result = resolveGradingFeedback(values, report).feedback.ans
		expect(result?.correct).toBe(report.ans?.correct)
		expect(result?.message).toBeTruthy()
	}
	for (const correct of [true, false]) {
		const result = resolveGradingFeedback(values, { ans: { correct } }, undefined, undefined, true).feedback.ans
		expect(result?.correct).toBe(correct)
		expect(result?.message).toBeTruthy()
	}
})

it.each(['checks', 'fallbackChecks'] as const)('defers strict validation while %s cannot run', stage => {
	const check = vi.fn(() => undefined)
	const options = { fields: { ans: { [stage]: [check] } } }
	expect(resolveGradingFeedback(values, unknownIncorrectNote, options, undefined, true).feedback.ans?.message).toBeTruthy()
	expect(check).not.toHaveBeenCalled()
	expect(() => resolveGradingFeedback(values, unknownIncorrectNote, options, {}, true)).toThrow(/incorrectNote/)
	expect(check).toHaveBeenCalledOnce()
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

it('preserves reported subfield verdicts when a custom check provides the message', () => {
	const report: InputExerciseReport = { ans: { correct: false, note: { code: 'customNote' }, subfields: { 0: { correct: true }, 1: { correct: false } } } }
	const options = { fields: { ans: [() => 'Custom message'] } }
	expect(resolveGradingFeedback(values, report, options, {}, true).feedback.ans).toEqual({ correct: false, message: 'Custom message', subfields: { 0: { correct: true }, 1: { correct: false } } })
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

it('overrides messages for graded options by index and uses a default callback', () => {
	const defaultMessage = vi.fn(({ index, optionCorrect }: { index: number, optionCorrect: boolean }) => optionCorrect ? `Correct ${index}` : undefined)
	const options: FeedbackOptions<object> = { fields: { ans: { 2: 'Wrong option', defaultMessage } } }
	const inputValues = { ans: { type: 'MultipleChoice', value: [1, 2] } }
	const report: InputExerciseReport = { ans: { correct: false, note: { code: 'missingOptions' }, subfields: { 1: { correct: true }, 2: { correct: false } } } }
	const result = resolveGradingFeedback(inputValues, report, options, {}).feedback.ans
	expect(result?.subfields).toEqual({ 1: { correct: true, message: 'Correct 1' }, 2: { correct: false, message: 'Wrong option' } })
	expect(result?.message).toBeTruthy()
	expect(result?.correct).toBe(false)
	expect(defaultMessage).toHaveBeenCalledOnce()
})

it('does not add an overall correctness message when option feedback suffices', () => {
	const result = resolveGradingFeedback({ ans: { type: 'MultipleChoice', value: [1] } }, { ans: { correct: false, note: { code: 'missingOptions' }, subfields: { 1: { correct: false } } } }, undefined, undefined, true).feedback.ans
	expect(result?.message).toBeUndefined()
	expect(result?.subfields?.[1]?.message).toBeTruthy()
	expect(result?.subfields?.[0]).toBeUndefined()
})
