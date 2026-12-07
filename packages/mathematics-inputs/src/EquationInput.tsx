import { useTextTranslation, withTranslation } from '@step-wise/i18n'

import { type MathInputProps, MathInput } from './MathInput.tsx'
import { equationMessages } from './messages.ts'

export type EquationInputProps = Omit<MathInputProps<'Equation'>, 'fullWidth'>

function EquationInputBase(props: EquationInputProps) {
	const defaultPlaceholder = useTextTranslation({ ...equationMessages, id: 'placeholder', source: 'Enter an equation' })
	return <MathInput {...props} kind="Equation" defaultPlaceholder={defaultPlaceholder} />
}

export const EquationInput = withTranslation(EquationInputBase, {
	tag: 'equation-input',
	translatedProps: ['label', 'prefix'],
	canCopy: false,
	canDelete: false,
})
