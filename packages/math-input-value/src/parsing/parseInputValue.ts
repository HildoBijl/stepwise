import { removeWhitespace } from '@step-wise/js-utils'

import { type InterpretationSettingsOptions, type InterpretationSettings, type ExpressionSettingsOptions, resolveInterpretationSettings } from '../settings/index.ts'
import type { ExpressionInputValue, EquationInputValue, ExpressionValue } from '../types/index.ts'
import { createExpressionInputValue, createEquationInputValue } from '../utils/index.ts'

import { parseFunctionsAndAccents, parseSubSups, parseFractions } from './steps/index.ts'

export function parseExpressionInputValue(source: string, interpretationSettings?: InterpretationSettingsOptions, expressionSettings?: ExpressionSettingsOptions): ExpressionInputValue {
	const settings = resolveInterpretationSettings(interpretationSettings)
	return createExpressionInputValue(parseExpressionValue(source, settings), interpretationSettings, expressionSettings)
}

export function parseEquationInputValue(source: string, interpretationSettings?: InterpretationSettingsOptions, expressionSettings?: ExpressionSettingsOptions): EquationInputValue {
	const settings = resolveInterpretationSettings(interpretationSettings)
	return createEquationInputValue(parseExpressionValue(source, settings), interpretationSettings, expressionSettings)
}

function parseExpressionValue(source: string, settings: InterpretationSettings): ExpressionValue {
	const parseParts = (value: ExpressionValue, settings: InterpretationSettings): ExpressionValue => {
		value = parseFunctionsAndAccents(value, settings, parseParts)
		value = parseSubSups(value, settings, (inner, settings) => parseParts([inner], settings))
		return parseFractions(value, settings, parseParts).map(part => typeof part === 'string' ? removeWhitespace(part) : part)
	}
	const text = source.trim().replace(/\s+/g, ' ').replace(/ *\/ */g, '/').replace(/([_^]) +/g, '$1')
	return parseParts([text], settings)
}
