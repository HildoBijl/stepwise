import { expect, expectTypeOf, it } from 'vitest'

import { type FieldGradeReport, type GradingNote, isGradingReport, readFieldGradeReport } from './index.ts'

it('retains the note for either verdict and for subfields', () => {
	type Note = GradingNote<'wrongSign' | 'accuracyWarning' | 'wrongOption'>
	type Report = FieldGradeReport<Note>
	expectTypeOf<NonNullable<Report['subfields']>[string]['note']>().toEqualTypeOf<Note | undefined>()
	const report = {
		incorrect: { correct: false, note: { code: 'wrongSign' } },
		correct: { correct: true, note: { code: 'accuracyWarning', data: { difference: 0.1 } } },
		options: { correct: false, subfields: { 0: { correct: true }, 2: { correct: false, note: { code: 'wrongOption' } } } },
	}
	expect(isGradingReport(report)).toBe(true)
	for (const [fieldId, field] of Object.entries(report)) expect(readFieldGradeReport(report, fieldId)).toEqual(field)
})

it('rejects invalid notes in grading reports and omits them when reading a field', () => {
	const report = { answer: { correct: true, note: { code: 123 } } }
	expect(isGradingReport(report)).toBe(false)
	expect(readFieldGradeReport(report, 'answer')).toEqual({ correct: true })
})
