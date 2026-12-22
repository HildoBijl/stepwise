import { asExpression, expressionConstants } from '@step-wise/cas'
import { M, BM } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type MonoExerciseComponentData, FeedbackTranslation } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsMonoExerciseComponent } from 'ui/eduTools/exercises/createMathematicsMonoExerciseComponent'

// Definition.
const lookUpElementaryDerivative = exercises.mathematics.derivatives.basicRules.lookUpElementaryDerivative.exercises.lookUpElementaryDerivative
type Content = MonoExerciseComponentData<typeof lookUpElementaryDerivative>

// Problem.
function Problem({ parameters: { x, f, func } }: Content['Problem']) {
	return <>
		<Par>Gegeven is de functie <BM>{f}\left({x}\right) = {func}.</BM> Bepaal de afgeleide <M>{f}'\left({x}\right).</M></Par>
		<ExpressionInput fieldId="derivative" prefix={<M>{f}'\left({x}\right)=</M>} label="Vul hier het resultaat in" fullWidth features={{ subscripts: false }} validateDomainValue={validateWithVariables([asExpression(x)])} />
	</>
}

// Solution.
function Solution({ parameters: { f, x, func }, solution }: Content['Solution']) {
	if (!solution) return null
	const { derivative } = solution

	// Check the various cases that we may have.
	if (func.isPower() && func.exponent.isNumeric()) { // x^n
		const n = func.exponent.toNumber()
		return <>
			<Par>Merk op dat we de gegeven functie <M>{f}\left({x}\right) = {func}</M> kunnen schrijven als <M>{x}^n,</M> waarbij bij ons <M>n = {n}.</M> De afgeleide kunnen we hiermee opzoeken als <BM>{f}'\left({x}\right) = n{x}^(n-1) = {n}{x}^({n}-1).</BM> Of in woorden: we halen de macht <M>{n}</M> naar voren (als vermenigvuldiging) waarna we de macht zelf verlagen met één. Het bovenstaande kan eventueel nog gesimplificeerd worden tot <BM>{f}'\left({x}\right) = {derivative}.</BM></Par>
		</>
	}
	if (func.isFraction() && (func.denominator.equalStructure(x) || (func.denominator.isPower() && func.denominator.exponent.isNumeric()))) { // 1/x^n
		const n = func.denominator.equalStructure(x) ? 1 : func.denominator.exponent.toNumber()
		return <>
			<Par>Merk op dat we de gegeven functie <M>{f}\left({x}\right) = {func} = {x}^(-{n})</M> kunnen schrijven als <M>{x}^n,</M> waarbij bij ons <M>n = -{n}.</M> De afgeleide kunnen we hiermee opzoeken als <BM>{f}'\left({x}\right) = n{x}^(n-1) = \left(-{n}\right){x}^(-{n}-1).</BM> Of in woorden: we halen de macht <M>-{n}</M> naar voren (als vermenigvuldiging) waarna we de macht zelf verlagen met één. Het bovenstaande kan eventueel nog gesimplificeerd worden tot <BM>{f}'\left({x}\right) = -{n}{x}^(-{n + 1}) = -\frac({n})({x}^({n + 1})).</BM></Par>
		</>
	}
	if (func.isSqrt()) { // sqrt(x)
		return <>
			<Par>We kunnen direct opzoeken dat de afgeleide van <M>{f}\left({x}\right) = {func}</M> gelijk is aan <BM>{f}'\left({x}\right) = \frac(1)(2\sqrt({x})).</BM> Hiermee is de opgave klaar.</Par>
			<Par>Een andere manier om het bovenstaande in te zien is door de wortel eerst als macht te schrijven, volgens <BM>{f}\left({x}\right) = {func} = {x}^(\frac(1)(2)).</BM> We kunnen nu de standaard regel voor de afgeleide van <M>{x}^n</M> toepassen, waarbij <M>n = \frac(1)(2).</M> We halen de macht naar voren (als vermenigvuldiging) waarna we de macht zelf verlagen met één. Oftewel, <BM>{f}'\left({x}\right) = \frac(1)(2) {x}^(\frac(1)(2)-1) = \frac(1)(2) {x}^(-\frac(1)(2)).</BM> Een negatieve macht betekent 'delen door het getal met positieve macht' waardoor we dit ook kunnen schrijven als<BM>{f}'\left({x}\right) = \frac(1)(2{x}^(\frac(1)(2))) = \frac(1)(2\sqrt({x})).</BM> En dit is hetzelfde als wat we eerder opgezocht hebben.</Par>
		</>
	}
	if (func.isRoot()) {
		const n = func.degree.toNumber()
		return <>
			<Par>Merk op dat we de gegeven functie <M>{f}\left({x}\right) = {func}</M> kunnen schrijven als <M>\sqrt[n]({x}),</M> waarbij bij ons <M>n = {n}.</M> De afgeleide kunnen we hiermee opzoeken als <BM>{f}'\left({x}\right) = \frac(1)(n\sqrt[n]({x}^(n-1))) = \frac(1)({n}\sqrt[{n}]({x}^({n === 2 ? `` : (n - 1)}))).</BM> Hiermee is de opgave klaar.</Par>
			<Par>Een andere manier om het bovenstaande in te zien is door de wortel eerst als macht te schrijven, volgens <BM>{f}\left({x}\right) = {func} = {x}^(\frac(1)({n})).</BM> We kunnen nu de standaard regel voor de afgeleide van <M>{x}^n</M> toepassen, waarbij <M>n = \frac(1)({n}).</M> We halen de macht naar voren (als vermenigvuldiging) waarna we de macht zelf verlagen met één. Oftewel, <BM>{f}'\left({x}\right) = \frac(1)({n}) {x}^(\frac(1)({n})-1) = \frac(1)({n}) {x}^(-\frac({n - 1})({n})).</BM> Een negatieve macht betekent 'delen door het getal met positieve macht' waardoor we dit ook kunnen schrijven als<BM>{f}'\left({x}\right) = \frac(1)({n}{x}^(\frac({n - 1})({n}))) = \frac(1)({n}\sqrt[{n}]({x}^({n === 2 ? `` : (n - 1)}))).</BM> En dit is hetzelfde als wat we eerder opgezocht hebben.</Par>
		</>
	}
	if (func.isPower() && !func.base.equalStructure(expressionConstants.e)) {
		const g = func.base.toNumber()
		return <>
			<Par>Merk op dat we de gegeven functie <M>{f}\left({x}\right) = {func}</M> kunnen schrijven als <M>g^{x},</M> waar wij een grondgetal hebben van <M>g = {g}.</M> De afgeleide kunnen we hiermee opzoeken als <BM>{f}'\left({x}\right) = \ln\left(g\right) g^{x} = {derivative}.</BM> Hiermee is de opgave klaar.</Par>
			<Par>Een andere manier om het bovenstaande in te zien is door de macht eerst om te schrijven naar een macht met grondgetal <M>e,</M> volgens <BM>{f}\left({x}\right) = {func} = \left(e^(\ln\,\left({g}\right))\right)^{x} = e^(\ln\,\left({g}\right){x}).</BM> Via de kettingregel (die pas later geleerd wordt, dus deze ken je waarschijnlijk nog niet) kunnen we de afgeleide hiervan vinden als <BM>{f}'\left({x}\right) = \ln\left({g}\right) e^(\ln\,\left({g}\right){x}) = \ln\left({g}\right) {g}^{x}.</BM> En dit is hetzelfde als wat we eerder opgezocht hebben.</Par>
		</>
	}
	if (func.isLog()) {
		const g = func.base.toNumber()
		return <>
			<Par>Merk op dat we de gegeven functie <M>{f}\left({x}\right) = {func}</M> kunnen schrijven als <M>^g \! \log({x}),</M> waar wij een grondgetal hebben van <M>g = {g}.</M> De afgeleide kunnen we hiermee opzoeken als <BM>{f}'\left({x}\right) = \frac(1)(\ln\left(g\right) {x}) = {derivative}.</BM> Hiermee is de opgave klaar.</Par>
			<Par>Een andere manier om het bovenstaande in te zien is door het logaritme eerst om te schrijven naar het natuurlijke logaritme, volgens <BM>{f}\left({x}\right) = {func} = \frac(\ln\left({x}\right))(\ln\left({g}\right)) = \frac(1)(\ln\left({g}\right)) \ln\left({x}\right).</BM> We kunnen nu de standaard regel voor de afgeleide van <M>\ln\left({x}\right)</M> toepassen, samen met de constanteregel. (Deze regel leer je mogelijk binnenkort pas.) Zo vinden we <BM>{f}'\left({x}\right) = \frac(1)(\ln\left({g}\right)) \cdot \frac(1)({x}) = {derivative}.</BM> En dit is hetzelfde als wat we eerder opgezocht hebben.</Par>
		</>
	}
	if (func.isInteger()) {
		return <Par>De afgeleide van een constante waarde is altijd nul. We hebben dus <BM>{f}'\left({x}\right) = {derivative}.</BM></Par>
	}

	// In all remaining cases a simple look-up suffices.
	return <Par>We kunnen direct opzoeken dat de afgeleide van <M>{f}\left({x}\right) = {func}</M> gelijk is aan <BM>{f}'\left({x}\right) = {derivative}.</BM></Par>
}

// Feedback.
function checkDerivative({ fieldReport }: Content['feedbackCheck']) {
	switch (fieldReport.note?.code) {
		case 'constantDerivative': return <FeedbackTranslation id="constantDerivative">The derivative is simply a constant number.</FeedbackTranslation>
		case 'missingPowerRuleProduct': return <FeedbackTranslation id="missingPowerRuleProduct">A product is expected here. Have you brought the exponent down as a factor?</FeedbackTranslation>
		case 'missingPowerRuleCoefficient': return <FeedbackTranslation id="missingPowerRuleCoefficient">Bring the exponent down as a constant factor.</FeedbackTranslation>
		case 'wrongPowerRuleCoefficient': return <FeedbackTranslation id="wrongPowerRuleCoefficient">Check the number you multiplied by. It should be the original exponent.</FeedbackTranslation>
		case 'missingPowerRuleVariable': return <FeedbackTranslation id="missingPowerRuleVariable">Your product is missing a factor containing the variable.</FeedbackTranslation>
		case 'wrongPowerRuleVariable': return <FeedbackTranslation id="wrongPowerRuleVariable">Check the factor containing the variable. It can be written more simply.</FeedbackTranslation>
		case 'missingPowerRulePower': return <FeedbackTranslation id="missingPowerRulePower">The product should also contain a power of the variable.</FeedbackTranslation>
		case 'wrongPowerRuleExponent': return <FeedbackTranslation id="wrongPowerRuleExponent">Check the exponent. Have you reduced it by one?</FeedbackTranslation>
		case 'rewriteNegativePower': return <FeedbackTranslation id="rewriteNegativePower">Try rewriting the function using a negative exponent first.</FeedbackTranslation>
		case 'rewriteFractionalPower': return <FeedbackTranslation id="rewriteFractionalPower">Try rewriting the root using a fractional exponent first.</FeedbackTranslation>
		case 'checkDerivativeBase': return <FeedbackTranslation id="checkDerivativeBase">Check whether you used the correct base in the differentiation rule.</FeedbackTranslation>
		case 'checkConstantSlope': return <FeedbackTranslation id="checkConstantSlope">Picture the graph of the constant function. What is its slope?</FeedbackTranslation>
		case 'lookUpDerivative': return <FeedbackTranslation id="lookUpDerivative">You can look up this derivative directly in the table of rules.</FeedbackTranslation>
	}
}

// Build.
export const exerciseComponent = createMathematicsMonoExerciseComponent(lookUpElementaryDerivative, { Problem, Solution, feedback: { fields: { derivative: [checkDerivative] } } })
