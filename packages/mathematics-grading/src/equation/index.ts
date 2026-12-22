import type { EquationRequirementCode } from './requirements/index.ts'
import type { EquationDiagnosticCode } from './diagnostics/index.ts'

export type EquationNoteCode = EquationRequirementCode | EquationDiagnosticCode

export * from './requirements/index.ts'
export { type EquationDiagnosticCode, equationDiagnostics, diagnoseEquation, diagnoseEquationStructure } from './diagnostics/index.ts'
export * from './gradeEquation.ts'
