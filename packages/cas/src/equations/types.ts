import type { EquationInputValue } from '@step-wise/math-input-value'

import type { ExpressionLike, Expression, ExpressionAncestors, ExpressionStorageValue, ExpressionSettingsOptions } from '../expressions/index.ts'

// Equation attributes
export const equationSideNames = ['left', 'right'] as const
export type EquationSideName = typeof equationSideNames[number]

// Helper function to flip an equation's side to the opposite side.
export function getOtherEquationSide(side: EquationSideName): EquationSideName {
	return side === 'left' ? 'right' : 'left'
}

// Method argument types
export type EquationSideCheck = (side: Expression, sideName: EquationSideName) => boolean
export type EquationSideTransform = (side: Expression, sideName: EquationSideName) => Expression
export type EquationSideFunction = (side: Expression, sideName: EquationSideName) => void
export type ExpressionInEquationCheck = (expression: Expression, ancestors: ExpressionAncestors, sideName: EquationSideName) => boolean
export type ExpressionInEquationTransform = (expression: Expression, ancestors: ExpressionAncestors, sideName: EquationSideName) => Expression
export type ExpressionInEquationFunction = (expression: Expression, ancestors: ExpressionAncestors, sideName: EquationSideName) => void

// Input
export type EquationObjectInput = Record<EquationSideName, ExpressionLike> & { settings?: ExpressionSettingsOptions }
export type EquationInput = EquationInputValue | EquationObjectInput | string

// Serialization
export type EquationStorageValue = Record<EquationSideName, ExpressionStorageValue>
export type SerializedEquation = {
	type: 'Equation'
	value: EquationStorageValue
	settings?: ExpressionSettingsOptions
}
