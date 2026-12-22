import type { FieldGradeReport, GradingReport } from '@step-wise/grading'

// The full grading report for an input exercise.
export type InputExerciseReport<TField extends FieldGradeReport = FieldGradeReport> = GradingReport<TField>

// For groups, there is one report per user.
export type GroupInputExerciseReport = Record<string, InputExerciseReport>
