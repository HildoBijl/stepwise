import type { PlainDataObject } from '@step-wise/js-utils'

// An info note about some grading matter.
export type GradingNote<TCode extends string = string> = { code: TCode, data?: PlainDataObject }

// The report for a single field.
export type FieldGradeReport<TIssue extends GradingNote = GradingNote, TAdvisory extends GradingNote = GradingNote> = ({ correct: true, advisory?: TAdvisory } | { correct: false, issue?: TIssue }) & {
	subfields?: Record<string, FieldGradeReport>
}

// The full grading report for multiple fields.
export type InputExerciseReport<TField extends FieldGradeReport = FieldGradeReport> = Record<string, TField>

// The grading result: a multi-field report with an aggregated correct flag.
export type GradingResult<TField extends FieldGradeReport = FieldGradeReport> = { correct: boolean, report: InputExerciseReport<TField> }

// For groups, there is one report per user.
export type GroupInputExerciseReport = Record<string, InputExerciseReport>
