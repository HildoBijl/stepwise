import type { PlainDataObject } from '@step-wise/js-utils'

// An info note about some grading matter.
export type GradingNote<TCode extends string = string> = { code: TCode, data?: PlainDataObject }

// The report for a single field.
export type FieldGradeReport<TNote extends GradingNote = GradingNote> = {
	correct: boolean
	note?: TNote
	subfields?: Record<string, FieldGradeReport<TNote>>
}

// The full grading report for multiple fields.
export type GradingReport<TField extends FieldGradeReport = FieldGradeReport> = Record<string, TField>

// The grading result: a multi-field report with an aggregated correct flag.
export type GradingResult<TField extends FieldGradeReport = FieldGradeReport> = { correct: boolean, report: GradingReport<TField> }
