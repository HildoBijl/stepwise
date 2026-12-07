import { useTextTranslation, withTranslation } from '@step-wise/i18n'

import { type MathInputProps, MathInput } from '../field/index.ts'
import { expressionMessages } from '../translationScopes.ts'

export type ExpressionInputProps = MathInputProps<'Expression'>

function ExpressionInputBase(props: ExpressionInputProps) {
	const defaultPlaceholder = useTextTranslation({ ...expressionMessages, id: 'placeholder', source: 'Enter an expression' })
	return <MathInput {...props} kind="Expression" defaultPlaceholder={defaultPlaceholder} />
}

export const ExpressionInput = withTranslation(ExpressionInputBase, {
	tag: 'expression-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
