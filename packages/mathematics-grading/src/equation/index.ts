import type { EquationRequirementCode } from './requirements/index.ts'
import type { EquationDiagnosticCode } from './diagnostics/index.ts'

export type EquationIssueCode = EquationRequirementCode | EquationDiagnosticCode
export type EquationAdvisoryCode = EquationRequirementCode

export * from './requirements/index.ts'
export { type EquationDiagnosticCode, equationDiagnostics, diagnoseEquation, diagnoseEquationStructure } from './diagnostics/index.ts'
export * from './gradeEquation.ts'
