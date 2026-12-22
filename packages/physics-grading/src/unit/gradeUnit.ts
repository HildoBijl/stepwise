import type { FieldGradeReport, GradingNote } from '@step-wise/grading'
import { type Unit, type UnitEqualityOptionsInput, resolveUnitEqualityOptions } from '@step-wise/physics-core'

// Set up types for the grading reports.
export type UnitNoteCode = 'wrongDimension' | 'wrongUnitSize' | 'reorderedUnit' | 'equivalentUnit' | 'nonStandardUnit'
export type UnitGradeReport = FieldGradeReport<GradingNote<UnitNoteCode>>

// Grade the unit according to the required representation and size.
export function gradeUnit(answer: Unit, expected: Unit, options?: UnitEqualityOptionsInput): UnitGradeReport {
	return expected.equals(answer, options) ? { correct: true } : { correct: false, note: { code: getUnitNoteCode(answer, expected, options) } }
}

// Diagnose a unit mismatch by relaxing the representation requirements.
export function getUnitNoteCode(answer: Unit, expected: Unit, options?: UnitEqualityOptionsInput): UnitNoteCode {
	const settings = resolveUnitEqualityOptions(options)
	const physicalComparison = expected.checkEquality(answer, { target: 'base' })
	if (!physicalComparison.form.equal) return 'wrongDimension'
	if (settings.checkSize && !physicalComparison.size.equal) return 'wrongUnitSize'
	if (!settings.sort && expected.equals(answer, { ...settings, sort: true })) return 'reorderedUnit'
	return 'equivalentUnit'
}
