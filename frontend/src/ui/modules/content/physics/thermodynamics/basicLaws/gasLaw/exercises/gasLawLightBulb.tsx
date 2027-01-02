import { barToPascalFactor as pConversion, cubicMetersToCubicCentimetersFactor as VConversion, celsiusToKelvinOffset as TConversion } from '@step-wise/physics-data'
import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.basicLaws.gasLaw.exercises.gasLawLightBulb
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p, V, T } }: Content['Problem']) {
	return <>
		<Par>Een gloeilamp met inhoud <M>{V}</M> is met argongas gevuld. De druk binnen de gloeilamp is gemeten als <M>{p}.</M> De gloeilamp staat uit, waardoor zijn temperatuur gelijk is aan de omgevingstemperatuur <M>{T}.</M> Bereken de massa van het argongas.</Par>
		<StepInputArea><QuantityInput fieldId="m" prefix={<M>m=</M>} label="Massa" /></StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Zet alle gegeven waarden in standaard eenheden.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="Vs" prefix={<M>V=</M>} label="Volume" /></Substep>
					<Substep substep={2}><QuantityInput fieldId="ps" prefix={<M>p=</M>} label="Druk" /></Substep>
					<Substep substep={3}><QuantityInput fieldId="Ts" prefix={<M>T=</M>} label="Temperatuur" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { V, Vs, p, ps, T, Ts } }: Content['Solution']) {
		const pInBar = p.setUnit('bar')
		return <>
			<Par>De standaard eenheid van volume is de kubieke meter. Om van kubieke centimeter naar kubieke meter te gaan gebruiken we een conversiefactor van <M>{VConversion}.</M> Het volume is daarmee <BM>V = \frac{V}{VConversion} = {Vs}.</BM></Par>
			<Par>De standaard eenheid van druk is Pascal. Als eerste schrijven we <M>p = {p}</M> als <M>p = {pInBar}.</M> Vervolgens zetten we dit om. De conversiefactor van bar naar Pascal is <M>{pConversion}.</M> Dit vertelt ons dat de druk gelijk is aan <BM>p = {pInBar} \cdot {pConversion} = {ps}.</BM></Par>
			<Par>De standaard eenheid van temperatuur is de Kelvin. Om van graden Celsius naar Kelvin te gaan tellen we er <M>{TConversion.value}</M> bij op. Hiermee krijgen we <BM>T = {T.value} + {TConversion.value} = {Ts}.</BM></Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Zoek de specifieke gasconstante van het gas op, in standaard eenheden.</Par>
			<StepInputArea>
				<QuantityInput fieldId="Rs" prefix={<M>R_s=</M>} label="Specifieke gasconstante" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs } }: Content['Solution']) {
		return <Par>De specifieke gasconstante van argon is <M>R_s = {Rs}.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken via de gaswet de massa van het gas in de gloeilamp.</Par>
			<StepInputArea>
				<QuantityInput fieldId="m" prefix={<M>m=</M>} label="Massa" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, m, ps, Vs, Ts } }: Content['Solution']) {
		return <Par>De gaswet zegt <BM>pV = mR_sT.</BM> Om <M>m</M> hieruit op te lossen delen we beide kanten van de vergelijking door <M>R_sT.</M> Het resultaat is <BM>m = \frac(pV)(R_sT) = \frac({ps.value} \cdot {Vs.value})({Rs.value} \cdot {Ts.value}) = {m}.</BM></Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
