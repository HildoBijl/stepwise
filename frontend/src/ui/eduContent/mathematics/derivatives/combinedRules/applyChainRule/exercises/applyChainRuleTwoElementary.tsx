import { Translation } from '@step-wise/i18n'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'
import { checkChainRule, checkConstantMultiple, checkElementaryDerivative } from '../../../feedback'

// Definition.
const definition = exercises.mathematics.derivatives.combinedRules.applyChainRule.exercises.applyChainRuleTwoElementary
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { x, f, g, h } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the function <BM>h\left({x}\right) = {h}.</BM> This function is the composition <M>h\left({x}\right) = f\left(g\left({x}\right)\right),</M> where <BMList><BMPart>f\left({x}\right) = {f},</BMPart><BMPart>g\left({x}\right) = {g}.</BMPart></BMList> Find the derivative <M>h'\left({x}\right).</M></Translation></Par>
		<StepInputArea>
			<ExpressionInput fieldId="derivative" prefix={<M>h'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([x])} />
		</StepInputArea>
	</>
}

// Step 1.
const differentiateFunctions = {
	Problem({ solution: { x } }: Content['Problem']) {
		return <>
			<Par><Translation>Find the individual derivatives of the functions <M>f\left({x}\right)</M> and <M>g\left({x}\right).</M></Translation></Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><ExpressionInput fieldId="fDerivative" prefix={<M>f'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([x])} /></Substep>
					<Substep substep={2}><ExpressionInput fieldId="gDerivative" prefix={<M>g'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([x])} /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, fDerivative, gDerivative } }: Content['Solution']) {
		return <Par><Translation>Using our table of elementary derivatives (and the constant multiple rule for <M>f\left({x}\right)</M>), we find <BMList>
				<BMPart>f'\left({x}\right) = {fDerivative},</BMPart>
				<BMPart>g'\left({x}\right) = {gDerivative}.</BMPart>
			</BMList></Translation></Par>
	},
}

// Step 2.
const combineDerivatives = {
	Problem({ solution: { x } }: Content['Problem']) {
		return <>
			<Par><Translation>Use the chain rule to construct the derivative <M>h'\left({x}\right)</M>.</Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="derivative" prefix={<M>h'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([x])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, g, gDerivative, derivativeRaw, derivative } }: Content['Solution']) {
		return <Par><Translation>The chain rule states that <BM>h'\left({x}\right) = f'\left(g\left({x}\right)\right) g'\left({x}\right).</BM> Applying it directly, we substitute <M>{g}</M> into the function <M>f'\left({x}\right)</M> and multiply the result by <M>{gDerivative}.</M> We find <BM>h'\left({x}\right) = {derivativeRaw}.</BM> This can be rewritten as <BM>h'\left({x}\right) = {derivative}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [differentiateFunctions, combineDerivatives],
	feedback: { fields: {
		derivative: { fallbackChecks: [checkChainRule] },
		fDerivative: { checks: [checkConstantMultiple], fallbackChecks: [checkElementaryDerivative] },
		gDerivative: { checks: [checkConstantMultiple], fallbackChecks: [checkElementaryDerivative] },
	} },
})
