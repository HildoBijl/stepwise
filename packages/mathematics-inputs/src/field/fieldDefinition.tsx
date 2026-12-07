import type { Equation, Expression } from '@step-wise/cas'
import type { FormFieldDefinition, LiveValidation } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import { type InputValue, createEmptyExpressionValue, isEmptyExpressionValue } from '@step-wise/math-input-value'

import { equationMessages, expressionMessages } from '../translationScopes.ts'
import type { ResolvedMathNotation } from '../settings/index.ts'
import { mapExpressionText, prepareEditorTree } from '../editor/index.ts'

export type MathInputKind = InputValue['type']
export type MathInputSettings = Pick<InputValue, 'interpretationSettings' | 'expressionSettings'>
type MathDraft = Pick<InputValue, 'value'> & MathInputSettings & { edited: boolean }
type MathInputValue<TKind extends MathInputKind> = Omit<InputValue, 'type'> & { type: TKind }
type MathDomainValues = { Expression: Expression, Equation: Equation }
type MathFieldDefinition<TKind extends MathInputKind> = FormFieldDefinition<MathDraft, MathInputValue<TKind>, MathDomainValues[TKind]>
export type MathDomainValidator<TKind extends MathInputKind> = NonNullable<MathFieldDefinition<TKind>['validateDomainValue']>
export type ExpressionDomainValidator = MathDomainValidator<'Expression'>
export type EquationDomainValidator = MathDomainValidator<'Equation'>

export function createMathFieldDefinition<TKind extends MathInputKind>(type: TKind, liveValidation: LiveValidation, getOptions: () => { notation: ResolvedMathNotation, settings: MathInputSettings, validateDomainValue?: MathDomainValidator<TKind> }): MathFieldDefinition<TKind> {
	return {
		defaultInputValue: { type, value: createEmptyExpressionValue() },
		hydrateInput: ({ value, interpretationSettings, expressionSettings }) => ({
			value: mapExpressionText(prepareEditorTree(value), getOptions().notation.hydrate),
			interpretationSettings, expressionSettings, edited: false,
		}),
		normalizeInput: ({ value, interpretationSettings, expressionSettings }) => {
			const { notation, settings } = getOptions()
			const interpretation = { ...interpretationSettings, ...settings.interpretationSettings }
			const expression = { ...expressionSettings, ...settings.expressionSettings }
			return {
				type,
				value: mapExpressionText(value, notation.normalize),
				...(Object.keys(interpretation).length > 0 && { interpretationSettings: interpretation }),
				...(Object.keys(expression).length > 0 && { expressionSettings: expression }),
			}
		},
		isInputValueEmpty: ({ value }) => isEmptyExpressionValue(value),
		getInterpretationErrorFeedback: error => getInterpretationErrorFeedback(type, error),
		liveValidation,
		validateDomainValue: data => getOptions().validateDomainValue?.(data) ?? { valid: true },
	}
}

function getInterpretationErrorFeedback(type: MathInputKind, error: unknown) {
	const code = error instanceof Error && 'code' in error ? error.code : undefined
	if (code === 'UnmatchedOpeningBracket' || code === 'UnmatchedClosingBracket') return <Translation {...expressionMessages} id="brackets">Check that every opening bracket has a matching closing bracket.</Translation>
	return type === 'Equation' ? getEquationFeedback(code) : getExpressionFeedback(code)
}

function getExpressionFeedback(code: unknown) {
	if (code === 'EmptyExpression') return <Translation {...expressionMessages} id="empty">Enter an expression or fill in the missing part.</Translation>
	return <Translation {...expressionMessages} id="invalid">Enter a valid mathematical expression.</Translation>
}

function getEquationFeedback(code: unknown) {
	switch (code) {
		case 'MissingEqualsSign': return <Translation {...equationMessages} id="missingEquals">Enter an equation with an equals sign.</Translation>
		case 'MultipleEqualsSigns': return <Translation {...equationMessages} id="multipleEquals">Use exactly one equals sign.</Translation>
		case 'NestedEqualsSign': return <Translation {...equationMessages} id="nestedEquals">Put the equals sign between the two sides of the equation.</Translation>
		case 'MissingEquationLeftSide': return <Translation {...equationMessages} id="missingLeft">Enter an expression to the left of the equals sign.</Translation>
		case 'MissingEquationRightSide': return <Translation {...equationMessages} id="missingRight">Enter an expression to the right of the equals sign.</Translation>
		case 'EmptyExpression': return <Translation {...equationMessages} id="empty">Fill in the missing part of the equation.</Translation>
		default: return <Translation {...equationMessages} id="invalid">Enter a valid equation.</Translation>
	}
}
