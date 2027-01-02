import { Translation } from '@step-wise/i18n'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { InputGroup } from '@step-wise/input-components'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { checkConstantMultiple, checkDerivative, checkElementaryDerivative, checkInnerFunction, checkOuterFunction, checkProductRule, methodFeedback } from '../../../feedback'

// Definition.
const definition = exercises.mathematics.derivatives.generalDerivatives.findAdvancedDerivative.exercises.findAdvancedDerivativeChainOfProduct
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { x, h } }: Content['Problem']) {
	return <>
		<Par><Translation>Consider the function <BM>h\left({x}\right) = {h}.</BM> Find the derivative <M>h'\left({x}\right).</M></Translation></Par>
		<StepInputArea>
			<ExpressionInput fieldId="derivative" prefix={<M>h'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([x])} />
		</StepInputArea>
	</>
}

// Step 1.
const identifyRule = {
	Problem({ solution: { x } }: Content['Problem']) {
		return <>
			<Par><Translation id="instruction">Determine which rule to apply. For a given <M>{x},</M> calculate the above function and determine the last operation according to the order of operations. (Ignore addition/subtraction and multiplication by constants.)</Translation></Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="method" choices={[
					<Translation id="productRule">A multiplication of "something involving <M>{x}</M>" by "something involving <M>{x}</M>". Apply the product rule.</Translation>,
					<Translation id="quotientRule">A division of "something involving <M>{x}</M>" by "something involving <M>{x}</M>". Apply the quotient rule.</Translation>,
					<Translation id="chainRule">Another type of function applied to "something involving <M>{x}</M>". Apply the chain rule.</Translation>,
				]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, fRaw } }: Content['Solution']) {
		return <Par><Translation>Here the last operation is <M>{fRaw},</M> into which we substitute "something involving <M>{x}</M>". This is another type of operation, so we apply the chain rule.</Translation></Par>
	},
}

// Step 2.
const identifyFunctions = {
	Problem({ solution: { x } }: Content['Problem']) {
		return <>
			<Par><Translation>Determine functions <M>f\left({x}\right)</M> and <M>g\left({x}\right)</M> such that <M>h\left({x}\right) = f\left(g\left({x}\right)\right).</M> (Make sure that <M>f\left({x}\right)</M> and <M>g\left({x}\right)</M> are easier to differentiate than <M>h\left({x}\right)</M> itself.)</Translation></Par>
			<StepInputArea>
				<InputGroup>
					<ExpressionInput fieldId="f" prefix={<M>f\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([x])} />
					<ExpressionInput fieldId="g" prefix={<M>g\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([x])} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, fRaw, f, g } }: Content['Solution']) {
		return <Par><Translation>We know that <M>{fRaw}</M> is the last operation. The outer function <M>f\left({x}\right)</M> must therefore contain this operation. What we substitute into it is <M>g\left({x}\right).</M> We find <BMList>
				<BMPart>f\left({x}\right) = {f},</BMPart>
				<BMPart>g\left({x}\right) = {g}.</BMPart>
			</BMList> Checking the result confirms that <M>h\left({x}\right) = f\left(g\left({x}\right)\right).</M></Translation></Par>
	},
}

// Step 3.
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
		return <Par><Translation>The derivative of <M>f\left({x}\right)</M> follows directly from our table of elementary derivatives, with the constant multiplier preserved. We find <BM>f'\left({x}\right) = {fDerivative}.</BM> The derivative of <M>g\left({x}\right)</M> is more involved. We need the product rule. Following the usual steps gives <BM>g'\left({x}\right) = {gDerivative}.</BM></Translation></Par>
	},
}

// Step 4.
const combineDerivatives = {
	Problem({ solution: { x } }: Content['Problem']) {
		return <>
			<Par><Translation>Use the chain rule to find the derivative <M>h'\left({x}\right).</M></Translation></Par>
			<StepInputArea>
				<ExpressionInput fieldId="derivative" prefix={<M>h'\left({x}\right)=</M>} fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([x])} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, derivativeRaw, derivative } }: Content['Solution']) {
		return <Par><Translation>Applying the chain rule <M>h'\left({x}\right) = f'\left(g\left({x}\right)\right) g'\left({x}\right)</M> directly gives <BM>h'\left({x}\right) = {derivativeRaw} = {derivative}.</BM></Translation></Par>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [identifyRule, identifyFunctions, differentiateFunctions, combineDerivatives],
	feedback: { fields: {
		derivative: { fallbackChecks: [checkDerivative] },
		f: { checks: [checkConstantMultiple], fallbackChecks: [checkOuterFunction] },
		g: { checks: [checkConstantMultiple], fallbackChecks: [checkInnerFunction] },
		fDerivative: { checks: [checkConstantMultiple], fallbackChecks: [checkElementaryDerivative] },
		gDerivative: { checks: [checkConstantMultiple], fallbackChecks: [checkProductRule] },
		method: { defaultMessage: methodFeedback },
	} },
})
