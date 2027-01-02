import { integerRange } from '@step-wise/js-utils'
import type { Equation } from '@step-wise/cas'
import { useFieldDomainValue } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'

export const numericFeatures = { trigonometry: false, logarithms: false, pi: false, euler: false }

export function NumSolutionsInput({ x }: { x: string }) {
	return <Translation group={['practice', 'shared', 'problem']} id="numSolutionsInput">
		<MultipleChoiceInput fieldId="numSolutions" choices={[
			<>There are no possible solutions for <M>{x}</M>.</>,
			<>There is <M>1</M> solution for <M>{x}</M>.</>,
			<>There are <M>2</M> solutions for <M>{x}</M>.</>,
			<>There are <M>3</M> solutions for <M>{x}</M>.</>,
		]} />
	</Translation>
}

export function RootInputs({ x, count, dependsOnCount = false }: { x: string, count: number, dependsOnCount?: boolean }) {
	if (!count) return null
	const fields = integerRange(1, count).map(index => 'ans' + index)
	return <InputGroup>
		{fields.map((fieldId, index) => <ExpressionInput key={fieldId} fieldId={fieldId} prefix={count === 1 ? <M>{x}=</M> : <M>{x}_{index + 1}=</M>} fullWidth preset="numeric" features={numericFeatures} validateDomainValue={validateWithVariables([])} retainOnUnmount feedbackDependencies={[...(dependsOnCount ? ['numSolutions'] : []), ...fields.filter(id => id !== fieldId)]} />)}
	</InputGroup>
}

export function CountAndRootsInput({ x }: { x: string }) {
	const count = useFieldDomainValue<number>('numSolutions')
	return <>
		<NumSolutionsInput x={x} />
		<RootInputs x={x} count={typeof count === 'number' ? count : 0} dependsOnCount />
	</>
}

export function Problem({ solution: { x, equation } }: { solution: { x: string, equation: Equation } }) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Find all possible solutions for <M>{x}</M> and simplify them as much as possible. (This includes pulling factors out of roots and canceling factors within fractions.)</Translation></Par>
		<StepInputArea><CountAndRootsInput x={x} /></StepInputArea>
	</>
}
