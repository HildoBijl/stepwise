import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkFraction } from './shared'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.addingSubtracting.addFractionsWithMultipleVariables.examples.splitFractionsNumberInDenominator
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Split this fraction into separate fractions, each without any addition/subtraction inside of them. Simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const splitFractions = {
	Problem({ solution: { plus, variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Split the fraction up into two fractions with a <Condition value={plus}><Condition.True>plus</Condition.True><Condition.False>minus</Condition.False></Condition> sign in-between. (Don't apply any further simplifications.)</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="split" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { plus, expression, leftExpression, rightExpression } }: Content['Solution']) {
		return <Par><Translation>When splitting up a fraction, the denominator (below) remains the same for both fractions. Only the numerator (above) will be split. This idea gives us <BM>{expression} = {leftExpression} {plus ? '+' : '-'} {rightExpression}.</BM> This has split up the fraction into two fractions that can still be simplified further.</Translation></Par>
	},
}

// Step 2.
const simplifyFractions = {
	Problem({ solution: { variables, leftExpression, rightExpression } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify both fractions as much as possible. Cancel out any factors appearing in both the numerator and the denominator.</Translation></Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><ExpressionInput fieldId="leftAns" prefix={<M>{leftExpression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></Substep>
					<Substep substep={2}><ExpressionInput fieldId="rightAns" prefix={<M>{rightExpression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { leftExpression, rightExpression, leftAns, rightAns } }: Content['Solution']) {
		return <Par><Translation>At the first fraction we can cancel out the factor <M>{leftExpression.numerator}</M>. This results in <BM>{leftExpression} = {leftAns}.</BM> For the second fraction we cancel out <M>{rightExpression.numerator}</M> to find <BM>{rightExpression} = {rightAns}.</BM></Translation></Par>
	},
}

// Step 3.
const combineTerms = {
	Problem({ solution: { plus, variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Write the two simplified fractions together in one expression, with once more a <Condition value={plus}><Condition.True>plus</Condition.True><Condition.False>minus</Condition.False></Condition> sign in-between.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { plus, expression, leftExpression, rightExpression, ans } }: Content['Solution']) {
		return <Par><Translation>The final result of the two fractions is <BM>{expression} = {leftExpression} {plus ? '+' : '-'} {rightExpression} = {ans}.</BM> These fractions are as simplified as we can possibly write them.</Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [splitFractions, simplifyFractions, combineTerms],
	feedback: { fields: { leftAns: [checkFraction], rightAns: [checkFraction], ans: [checkFraction] } },
})
