import type { ExpressionRequirementCode } from './requirements/index.ts'
import type { ExpressionDiagnosticCode } from './diagnostics/index.ts'

export type ExpressionIssueCode = ExpressionRequirementCode | ExpressionDiagnosticCode
export type ExpressionAdvisoryCode = ExpressionRequirementCode

export * from './requirements/index.ts'
export { type ExpressionDiagnosticCode, type SumDiagnosticCode, type ProductDiagnosticCode, type FractionDiagnosticCode, expressionDiagnostics, diagnoseExpression, diagnoseExpressionStructure } from './diagnostics/index.ts'
export * from './gradeExpression.ts'
