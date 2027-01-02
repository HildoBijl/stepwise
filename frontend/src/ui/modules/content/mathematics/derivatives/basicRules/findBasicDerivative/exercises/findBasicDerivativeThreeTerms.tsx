import { Translation } from '@step-wise/i18n'
import { asExpression } from '@step-wise/cas'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'
import { checkBasicFunction, checkConstantMultiple, checkDerivative, checkElementaryDerivative } from '../../../feedback'

// Definition.
const definition = exercises.mathematics.derivatives.basicRules.findBasicDerivative.exercises.findBasicDerivativeThreeTerms
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { x, f, func } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the function <BM>{f}\left({x}\right) = {func}.</BM> Find the derivative <M>{f}'\left({x}\right).</M></Translation></Par>
		<StepInputArea>
			<ExpressionInput fieldId="derivative" prefix={<M>{f}'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} />
		</StepInputArea>
	</>
}

// Step 1.
const identifyFunctions = {
	Problem({ solution: { f, x, c1, c2, c3 } }: Content['Problem']) {
		return <>
			<Par><Translation>The function <M>{f}\left({x}\right)</M> can also be written as <BM>{f}\left({x}\right) = {c1.toNumber() === 1 ? '' : c1.toNumber() === -1 ? '-' : c1} {f}_1\left({x}\right) {c2.toNumber() > 0 ? '+' : ''} {c2.toNumber() === 1 ? '' : c2.toNumber() === -1 ? '-' : c2} {f}_2\left({x}\right) {c3.toNumber() > 0 ? '+' : ''} {c3.toNumber() === 1 ? '' : c3.toNumber() === -1 ? '-' : c3} {f}_3\left({x}\right)</BM> for certain elementary functions <M>{f}_1\left({x}\right)</M>, <M>{f}_2\left({x}\right)</M> and <M>{f}_3\left({x}\right).</M> Determine these elementary functions.</Translation></Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><ExpressionInput fieldId="f1" prefix={<M>{f}_1\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} /></Substep>
					<Substep substep={2}><ExpressionInput fieldId="f2" prefix={<M>{f}_2\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} /></Substep>
					<Substep substep={3}><ExpressionInput fieldId="f3" prefix={<M>{f}_3\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { f, x, func, c1, c2, c3, f1, f2, f3 } }: Content['Solution']) {
		return <Par><Translation>For the functions <M>{f}_1\left({x}\right) = {f1}</M>, <M>{f}_2\left({x}\right) = {f2}</M> and <M>{f}_3\left({x}\right) = {f3}</M> we have <BM>{f}\left({x}\right) = {func} = {c1.toNumber() === 1 ? '' : c1.toNumber() === -1 ? '-' : c1} {f}_1\left({x}\right) {c2.toNumber() > 0 ? '+' : ''} {c2.toNumber() === 1 ? '' : c2.toNumber() === -1 ? '-' : c2} {f}_2\left({x}\right) {c3.toNumber() > 0 ? '+' : ''} {c3.toNumber() === 1 ? '' : c3.toNumber() === -1 ? '-' : c3} {f}_3\left({x}\right).</BM></Translation></Par>
	},
}

// Step 2.
const differentiateFunctions = {
	Problem({ solution: { f, x } }: Content['Problem']) {
		return <>
			<Par><Translation>Find the individual derivatives of the elementary functions <M>{f}_1\left({x}\right)</M>, <M>{f}_2\left({x}\right)</M> and <M>{f}_3\left({x}\right).</M></Translation></Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><ExpressionInput fieldId="f1Derivative" prefix={<M>{f}_1'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} /></Substep>
					<Substep substep={2}><ExpressionInput fieldId="f2Derivative" prefix={<M>{f}_2'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} /></Substep>
					<Substep substep={3}><ExpressionInput fieldId="f3Derivative" prefix={<M>{f}_3'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { f, x, f1Derivative, f2Derivative, f3Derivative } }: Content['Solution']) {
		return <Par><Translation>We can look up the derivatives directly in our table of elementary derivatives: <BMList>
				<BMPart>{f}_1'\left({x}\right) = {f1Derivative},</BMPart>
				<BMPart>{f}_2'\left({x}\right) = {f2Derivative},</BMPart>
				<BMPart>{f}_3'\left({x}\right) = {f3Derivative}.</BMPart>
			</BMList></Translation></Par>
	},
}

// Step 3.
const combineDerivatives = {
	Problem({ solution: { f, x, c1, c2, c3 } }: Content['Problem']) {
		return <>
			<Par><Translation>Construct the derivative <M>{f}'\left({x}\right)</M> using the sum rule and the constant multiple rule as follows: <BM>{f}'\left({x}\right) = {c1.toNumber() === 1 ? '' : c1.toNumber() === -1 ? '-' : c1} {f}_1'\left({x}\right) {c2.toNumber() > 0 ? '+' : ''} {c2.toNumber() === 1 ? '' : c2.toNumber() === -1 ? '-' : c2} {f}_2'\left({x}\right) {c3.toNumber() > 0 ? '+' : ''} {c3.toNumber() === 1 ? '' : c3.toNumber() === -1 ? '-' : c3} {f}_3'\left({x}\right).</BM></Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="derivative" prefix={<M>{f}'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { f, x, c1, c2, c3, f1Derivative, f2Derivative, f3Derivative, derivative } }: Content['Solution']) {
		return <Par><Translation>Applying the rule directly gives <BM>{f}'\left({x}\right) = {c1.toNumber() === 1 ? '' : c1.toNumber() === -1 ? '-' : c1} \left({f1Derivative}\right) {c2.toNumber() > 0 ? '+' : ''} {c2.toNumber() === 1 ? '' : c2.toNumber() === -1 ? '-' : c2} \left({f2Derivative}\right) {c3.toNumber() > 0 ? '+' : ''} {c3.toNumber() === 1 ? '' : c3.toNumber() === -1 ? '-' : c3} \left({f3Derivative}\right).</BM> This can be rewritten as <BM>{f}'\left({x}\right) = {derivative}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [identifyFunctions, differentiateFunctions, combineDerivatives],
	feedback: { fields: {
		derivative: { fallbackChecks: [checkDerivative] },
		f1: { fallbackChecks: [checkBasicFunction] },
		f1Derivative: { checks: [checkConstantMultiple], fallbackChecks: [checkElementaryDerivative] },
		f2: { fallbackChecks: [checkBasicFunction] },
		f2Derivative: { checks: [checkConstantMultiple], fallbackChecks: [checkElementaryDerivative] },
		f3: { fallbackChecks: [checkBasicFunction] },
		f3Derivative: { checks: [checkConstantMultiple], fallbackChecks: [checkElementaryDerivative] },
	} },
})
