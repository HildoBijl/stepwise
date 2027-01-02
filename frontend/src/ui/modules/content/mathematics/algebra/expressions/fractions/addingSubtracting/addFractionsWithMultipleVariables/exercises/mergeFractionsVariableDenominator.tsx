import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { LCM, checkFraction } from './shared'

// Definition.
const definition = exercises.mathematics.algebra.expressions.fractions.addingSubtracting.addFractionsWithMultipleVariables.exercises.mergeFractionsVariableDenominator
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, expression } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the expression <BM>{expression}.</BM> Write this as a single fraction and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
	</>
}

// Step 1.
const findDenominator = {
	Problem({ solution: { variables, leftExpression, rightExpression } }: Content['Problem']) {
		return <>
			<Par><Translation>Find the least common multiple of the two denominators <M>{leftExpression.denominator}</M> and <M>{rightExpression.denominator}</M>.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="denominator" prefix={<LCM />} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, leftExpression, rightExpression, denominator } }: Content['Solution']) {
		return <Par><Translation>Because of <M>{leftExpression.denominator}</M> we need the factors <M>{variables.x!}</M> and <M>{variables.z!}</M>. Due to <M>{rightExpression.denominator}</M> we also require the factors <M>{variables.y!}</M> and <M>{variables.z!}</M>. All together, we hence need the factors <M>{variables.x!}</M>, <M>{variables.y!}</M> and <M>{variables.z!}</M>. This gives the multiple <BM>{denominator}</BM>. This is the least common multiple of both <M>{leftExpression.denominator}</M> and <M>{rightExpression.denominator}</M>. The factor <M>{variables.z!}</M> should <strong>not</strong> be present twice.</Translation></Par>
	},
}

// Step 2.
const rewriteFractions = {
	Problem({ solution: { variables, leftExpression, rightExpression, denominator } }: Content['Problem']) {
		return <>
			<Par><Translation>Rewrite both fractions so that they have <M>{denominator}</M> as denominator.</Translation></Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><ExpressionInput fieldId="leftAns" prefix={<M>{leftExpression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></Substep>
					<Substep substep={2}><ExpressionInput fieldId="rightAns" prefix={<M>{rightExpression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { variables, leftExpression, rightExpression, leftAns, rightAns, denominator } }: Content['Solution']) {
		return <Par><Translation>We multiply the first fraction above and below by <M>{leftAns.numerator}</M>. This gives <BM>{leftExpression} = {leftAns}.</BM> The second fraction is multiplied above and below by <M>{rightAns.numerator}</M>. This results in <BM>{rightExpression} = {rightAns}.</BM> Both fractions now have <M>{denominator}</M> as denominator.</Translation></Par>
	},
}

// Step 3.
const mergeFractions = {
	Problem({ solution: { variables, expression } }: Content['Problem']) {
		return <>
			<Par><Translation>Merge the two rewritten fractions into a single fraction.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { plus, expression, leftAns, rightAns, ans } }: Content['Solution']) {
		return <Par><Translation>If we put it all together, we find <BM>{expression} = {leftAns} {plus ? '+' : '-'} {rightAns} = {ans}.</BM> This has merged the two fractions into a single fraction. Because we used the least common multiple in the denominator, no further simplifications are possible.</Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [findDenominator, rewriteFractions, mergeFractions],
	feedback: { fields: { denominator: [checkFraction], leftAns: [checkFraction], rightAns: [checkFraction], ans: [checkFraction] } },
})
