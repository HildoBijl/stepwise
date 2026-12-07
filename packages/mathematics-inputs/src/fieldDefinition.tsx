import type { Expression } from '@step-wise/cas'
import type { FormFieldDefinition, LiveValidation } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import { type ExpressionInputValue, createEmptyExpressionInputValue, isEmptyExpressionValue } from '@step-wise/math-input-value'

import { mathMessages } from './MathKeyboard.tsx'
import type { ResolvedMathNotation } from './notation.ts'
import { mapExpressionText, prepareEditorTree } from './tree.ts'

export type ExpressionDraft = Pick<ExpressionInputValue, 'value' | 'interpretationSettings' | 'expressionSettings'> & { edited: boolean }
type ExpressionFieldDefinition = FormFieldDefinition<ExpressionDraft, ExpressionInputValue, Expression>
export type ExpressionDomainValidator = NonNullable<ExpressionFieldDefinition['validateDomainValue']>

type Settings = Pick<ExpressionInputValue, 'interpretationSettings' | 'expressionSettings'>

export function createExpressionFieldDefinition(liveValidation: LiveValidation, getOptions: () => {
	notation: ResolvedMathNotation, settings: Settings, validateDomainValue?: ExpressionDomainValidator,
}): ExpressionFieldDefinition {
	return {
		defaultInputValue: createEmptyExpressionInputValue(),
		hydrateInput: ({ value, interpretationSettings, expressionSettings }) => ({
			value: mapExpressionText(prepareEditorTree(value), getOptions().notation.hydrate),
			interpretationSettings, expressionSettings, edited: false,
		}),
		normalizeInput: ({ value, interpretationSettings, expressionSettings }) => {
			const { notation, settings } = getOptions()
			const interpretation = { ...interpretationSettings, ...settings.interpretationSettings }
			const expression = { ...expressionSettings, ...settings.expressionSettings }
			return {
				type: 'Expression',
				value: mapExpressionText(value, notation.normalize),
				...(Object.keys(interpretation).length > 0 && { interpretationSettings: interpretation }),
				...(Object.keys(expression).length > 0 && { expressionSettings: expression }),
			}
		},
		isInputValueEmpty: ({ value }) => isEmptyExpressionValue(value),
		getInterpretationErrorFeedback: error => {
			const code = error instanceof Error && 'code' in error ? error.code : undefined
			if (code === 'EmptyExpression') return <Translation {...mathMessages} id="empty">Enter an expression or fill in the missing part.</Translation>
			if (code === 'UnmatchedOpeningBracket' || code === 'UnmatchedClosingBracket') return <Translation {...mathMessages} id="brackets">Check that every opening bracket has a matching closing bracket.</Translation>
			return <Translation {...mathMessages} id="invalid">Enter a valid mathematical expression.</Translation>
		},
		liveValidation,
		validateDomainValue: data => getOptions().validateDomainValue?.(data) ?? { valid: true },
	}
}
