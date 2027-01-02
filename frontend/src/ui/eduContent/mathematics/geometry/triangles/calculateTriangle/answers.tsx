import type { Expression } from '@step-wise/cas'
import { useFieldDomainValue } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import { M } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'

import { trigonometryFeatures, degreeSettings } from '../../inputSettings'

export function TriangleRuleInput() {
	return <Translation group={['practice', 'shared', 'problem']} id="ruleInput">
		<MultipleChoiceInput fieldId="rule" choices={[<>Use the sine rule.</>, <>Use the cosine rule.</>]} />
	</Translation>
}

export function NumSolutionsInput({ variable }: { variable: Expression }) {
	return <Translation group={['practice', 'shared', 'problem']} id="numSolutionsInput">
		<MultipleChoiceInput fieldId="numSolutions" choices={[
			<>There are no solutions for <M>{variable}</M>.</>,
			<>There is one solution for <M>{variable}</M>.</>,
			<>There are two solutions for <M>{variable}</M>.</>,
		]} />
	</Translation>
}

export function TriangleAnswers({ variable, base, count, dependsOnCount = false }: { variable: Expression, base: string, count: number, dependsOnCount?: boolean }) {
	if (count < 1 || count > 2) return null
	const fields = count === 1 ? [base] : [base + '1', base + '2']
	return <InputGroup>
		{fields.map((fieldId, index) => <ExpressionInput key={fieldId} fieldId={fieldId} prefix={count === 1 ? <M>{variable}=</M> : <M>{variable}_{index + 1}=</M>} fullWidth preset="numeric" features={trigonometryFeatures} expressionSettings={degreeSettings} validateDomainValue={validateWithVariables([])} retainOnUnmount feedbackDependencies={[...(dependsOnCount ? ['numSolutions'] : []), ...fields.filter(id => id !== fieldId)]} />)}
	</InputGroup>
}

export function CountAndAnswersInput({ variable, base }: { variable: Expression, base: string }) {
	const count = useFieldDomainValue<number>('numSolutions')
	return <>
		<NumSolutionsInput variable={variable} />
		<TriangleAnswers variable={variable} base={base} count={count ?? 0} dependsOnCount />
	</>
}
