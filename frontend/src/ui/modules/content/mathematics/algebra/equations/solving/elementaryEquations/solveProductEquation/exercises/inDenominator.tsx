import { M, BM } from '@step-wise/math-display'
import { Translation, Condition } from '@step-wise/i18n'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, EquationInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkBalance } from '../../feedback'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.elementaryEquations.solveProductEquation.examples.inDenominator
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { variables, equation } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the equation <BM>{equation}.</BM> Solve this equation for <M>{variables.x}</M> and simplify the result as much as possible.</Translation></Par>
		<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
	</>
}

// Step 1.
const moveFactor = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move the factor <M>{variables.x}</M> to the other side of the equation.</Translation></Par>
			<StepInputArea><EquationInput fieldId="moved" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, moved } }: Content['Solution']) {
		return <Par><Translation>Because <M>{variables.x}</M> was divided by, on the other side it will be multiplied by. This gives <BM>{moved}.</BM> Note that <M>{variables.x}</M> is not in a denominator anymore.</Translation></Par>
	},
}

// Step 2.
const isolateVariable = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Move all factors on the side of <M>{variables.x}</M> to the other side, except <M>{variables.x}</M> itself.</Translation></Par>
			<StepInputArea><EquationInput fieldId="isolated" preset="algebra" features={{ roots: false }} validateDomainValue={validateWithVariables(Object.values(variables))} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, isolated } }: Content['Solution']) {
		return <Par><Translation>We move the factor <M>{variables.a}</M> to the other side, where it turns into a division.<Condition value={variables.b.equalStructure(1)}><Condition.False> We also move the factor <M>{variables.b}</M> to the other side, where it becomes a multiplication.</Condition.False></Condition> All together, we wind up with <BM>{isolated}.</BM> Note that <M>{variables.x}</M> has been isolated.</Translation></Par>
	},
}

// Step 3.
const solveEquation = {
	Problem({ solution: { variables } }: Content['Problem']) {
		return <>
			<Par><Translation>Simplify the result for <M>{variables.x}</M> as much as possible.</Translation></Par>
			<StepInputArea><ExpressionInput fieldId="ans" prefix={<M>{variables.x}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} /></StepInputArea>
		</>
	},
	Solution({ solution: { variables, isolatedSolutionSimplified, fractionGcd, canSimplifyFraction, ans } }: Content['Solution']) {
		return <Par><Translation>First we write the fraction as a division between numbers, which is <BM>{variables.x} = {canSimplifyFraction ? isolatedSolutionSimplified : ans}.</BM> <Condition value={canSimplifyFraction}><Condition.True>We then simplify this fraction by canceling a factor <M>{fractionGcd}</M> in both the numerator and the denominator. This results in the final solution, <BM>{variables.x} = {ans}.</BM> It is not possible to simplify this any further.</Condition.True><Condition.False>No further factors can be canceled from this fraction: it is already as simplified as possible.</Condition.False></Condition></Translation></Par>
	},
}

// Step 4.
const checkSolution = {
	Problem({ solution: { variables, equation } }: Content['Problem']) {
		return <>
			<Par><Translation>Check the solution for <M>{variables.x}</M>: insert it into the original equation and simplify each side as much as possible.</Translation></Par>
			<StepInputArea>
				<InputGroup>
					<ExpressionInput fieldId="checkLeft" prefix={<M>{equation.left}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} />
					<ExpressionInput fieldId="checkRight" prefix={<M>{equation.right}=</M>} fullWidth preset="arithmetic" validateDomainValue={validateWithVariables([])} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { switchSides, variables, equation, ans, equationWithSolution, checkLeft, checkRight, canNumberSideBeSimplified } }: Content['Solution']) {
		return <Translation>
			<Par><Condition value={!switchSides}><Condition.True>The left side of the original equation is already a number without <M>{variables.x}</M>, so no substitution is necessary. <Condition value={canNumberSideBeSimplified}><Condition.True>It can still be simplified into <BM>{equation.left} = {checkLeft}.</BM></Condition.True><Condition.False>It also cannot be simplified, so it remains as is, being <M>{checkLeft}</M>.</Condition.False></Condition></Condition.True><Condition.False>Substituting <M>{variables.x} = {ans}</M> into the left side of the original equation gives us <BM>{equation.left} = {equationWithSolution.left}.</BM> Simplifying the resulting fraction turns it into <BM>{equationWithSolution.left} = {checkLeft}.</BM></Condition.False></Condition></Par>
			<Par><Condition value={switchSides}><Condition.True>The right side of the original equation is already a number without <M>{variables.x}</M>, so no substitution is necessary. <Condition value={canNumberSideBeSimplified}><Condition.True>It can still be simplified into <BM>{equation.right} = {checkRight}.</BM></Condition.True><Condition.False>It also cannot be simplified, so it remains as is, being <M>{checkRight}</M>.</Condition.False></Condition></Condition.True><Condition.False>Substituting <M>{variables.x} = {ans}</M> into the right side of the original equation gives us <BM>{equation.right} = {equationWithSolution.right}.</BM> Simplifying the resulting fraction turns it into <BM>{equationWithSolution.right} = {checkRight}.</BM></Condition.False></Condition></Par>
			<Par>Both sides of the equation reduce to the same number, which means that the solution is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [moveFactor, isolateVariable, solveEquation, checkSolution],
	feedback: { fields: { checkLeft: [checkBalance], checkRight: [checkBalance] } },
})
