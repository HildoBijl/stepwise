import { isPlainObject, InterpretationError } from '@step-wise/js-utils'
import { type ExpressionInputValue, type EquationInputValue, type ExpressionTextCursor, type ExpressionValue, type InputValuePart, getTopLevelBracketMatches, isEmptyExpressionValue, shiftExpressionTextCursorRight, sliceExpressionValue, isEquationInputValue, isTextPart, parseEquationInputValue } from '@step-wise/math-input-value'

import { type InterpretationSettingsOptions, type ExpressionSettingsOptions, isExpressionLike, Expression, asExpression } from '../expressions/index.ts'

import { type EquationObjectInput, type EquationInput } from './types.ts'

type EquationParts = { left: Expression, right: Expression, settings?: ExpressionSettingsOptions }

function hasEquationObjectInput(value: unknown): value is EquationObjectInput {
	return isPlainObject(value) && isExpressionLike(value.left) && isExpressionLike(value.right)
}

export function isEquationInput(value: unknown): value is EquationInput {
	return isEquationInputValue(value) || hasEquationObjectInput(value) || typeof value === 'string'
}

function interpretInputValue(value: EquationInputValue, interpretationSettings?: InterpretationSettingsOptions, expressionSettings?: ExpressionSettingsOptions): EquationParts {
	const mergedInterpretationSettings = { ...value.interpretationSettings, ...interpretationSettings }
	const mergedExpressionSettings = { ...value.expressionSettings, ...expressionSettings }
	const adjustedValue: EquationInputValue = {
		...value,
		...(Object.keys(mergedInterpretationSettings).length === 0 ? {} : { interpretationSettings: mergedInterpretationSettings }),
		...(Object.keys(mergedExpressionSettings).length === 0 ? {} : { expressionSettings: mergedExpressionSettings }),
	}
	const equalsCursor = findEqualsCursor(adjustedValue.value)
	const left: ExpressionInputValue = { ...adjustedValue, value: sliceExpressionValue(adjustedValue.value, undefined, equalsCursor), type: 'Expression' }
	const right: ExpressionInputValue = { ...adjustedValue, value: sliceExpressionValue(adjustedValue.value, shiftExpressionTextCursorRight(equalsCursor), undefined), type: 'Expression' }
	if (isEmptyExpressionValue(left.value)) throw new InterpretationError('Enter an expression to the left of the equals sign.', 'MissingEquationLeftSide')
	if (isEmptyExpressionValue(right.value)) throw new InterpretationError('Enter an expression to the right of the equals sign.', 'MissingEquationRightSide')
	return { left: asExpression(left), right: asExpression(right), settings: Object.keys(mergedExpressionSettings).length === 0 ? undefined : mergedExpressionSettings }
}

function interpretEquationObjectInput(value: EquationObjectInput, interpretationSettings?: InterpretationSettingsOptions, expressionSettings?: ExpressionSettingsOptions): EquationParts {
	const mergedExpressionSettings = { ...value.settings, ...expressionSettings }
	const settings = Object.keys(mergedExpressionSettings).length === 0 ? undefined : mergedExpressionSettings
	const result: EquationParts = {
		left: asExpression(value.left, interpretationSettings, settings),
		right: asExpression(value.right, interpretationSettings, settings),
	}
	if (settings) result.settings = settings
	return result
}

function interpretString(value: string, interpretationSettings?: InterpretationSettingsOptions, expressionSettings?: ExpressionSettingsOptions): EquationParts {
	return interpretInputValue(parseEquationInputValue(value, interpretationSettings, expressionSettings), interpretationSettings, expressionSettings)
}

export function interpretEquationInput(value: EquationInput, interpretationSettings?: InterpretationSettingsOptions, expressionSettings?: ExpressionSettingsOptions): EquationParts {
	if (isEquationInputValue(value)) return interpretInputValue(value, interpretationSettings, expressionSettings)
	if (hasEquationObjectInput(value)) return interpretEquationObjectInput(value, interpretationSettings, expressionSettings)
	if (typeof value === 'string') return interpretString(value, interpretationSettings, expressionSettings)
	throw new Error(`Invalid equation interpretation: cannot turn input of type "${typeof value}" into an equation.`)
}

// Find the single equation separator, ignoring literal text in subscripts.
function findEqualsCursor(value: ExpressionValue): ExpressionTextCursor {
	const brackets = getTopLevelBracketMatches(value)
	const precedes = (a: ExpressionTextCursor, b: ExpressionTextCursor) => a.part < b.part || a.part === b.part && a.cursor < b.cursor
	const nestedEquals = (part: number) => new InterpretationError('The equals sign must be at the outermost level of the equation.', 'NestedEqualsSign', part)
	let bracketIndex = 0
	let result: ExpressionTextCursor | undefined
	value.forEach((part, partIndex) => {
		if (!isTextPart(part)) {
			if (containsEquals(part)) throw nestedEquals(partIndex)
			return
		}
		for (const match of part.matchAll(/=/g)) {
			const equals = { part: partIndex, cursor: match.index }
			while (brackets[bracketIndex] && precedes(brackets[bracketIndex].closing, equals)) bracketIndex++
			const group = brackets[bracketIndex]
			if (group && precedes(group.opening, equals)) throw nestedEquals(partIndex)
			if (result) throw new InterpretationError('Could not interpret the equation due to multiple equals signs being present.', 'MultipleEqualsSigns', partIndex)
			result = equals
		}
	})
	if (result === undefined) throw new InterpretationError('Could not interpret the equation due to no equals sign being present at the ground level of the equation.', 'MissingEqualsSign')
	return result
}

function containsEquals(part: InputValuePart): boolean {
	if (typeof part === 'string') return part.includes('=')
	switch (part.type) {
		case 'Fraction': return part.numerator.some(containsEquals) || part.denominator.some(containsEquals)
		case 'SquareRoot': return part.radicand.some(containsEquals)
		case 'Root': return part.degree.some(containsEquals) || part.radicand.some(containsEquals)
		case 'Logarithm': return part.base.some(containsEquals)
		case 'SubSup': return part.superscript?.some(containsEquals) ?? false
		case 'Accent': return part.value.includes('=')
	}
}
