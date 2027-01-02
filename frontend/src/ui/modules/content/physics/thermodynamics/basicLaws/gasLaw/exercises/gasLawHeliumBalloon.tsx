import { kilogramsToGramsFactor as mConversion, celsiusToKelvinOffset as TConversion, barToPascalFactor as pConversion } from '@step-wise/physics-data'
import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.basicLaws.gasLaw.exercises.gasLawHeliumBalloon
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { m, T, p } }: Content['Problem']) {
	return <>
		<Par>We blazen een ballon op met heliumgas. We gebruiken hierbij <M>{m}</M> van dit gas. Uiteindelijk is de temperatuur van de ballon <M>{T}</M> en de druk <M>{p}.</M> Hoe groot is de ballon dan?</Par>
		<StepInputArea><QuantityInput fieldId="V" prefix={<M>V=</M>} label="Volume" /></StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Zet alle gegeven waarden in standaard eenheden.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="ms" prefix={<M>m=</M>} label="Massa" /></Substep>
					<Substep substep={2}><QuantityInput fieldId="Ts" prefix={<M>T=</M>} label="Temperatuur" /></Substep>
					<Substep substep={3}><QuantityInput fieldId="ps" prefix={<M>p=</M>} label="Druk" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, T, p, ms, Ts, ps } }: Content['Solution']) {
		return <>
			<Par>De standaard eenheid van massa is de kilogram. Om van gram naar kilogram te gaan gebruiken we een conversiefactor van <M>{mConversion}.</M> Hiermee wordt de massa <BM>m = \frac{m}{mConversion} = {ms}.</BM></Par>
			<Par>De standaard eenheid van temperatuur is de Kelvin. Om van graden Celsius naar Kelvin te gaan tellen we er <M>{TConversion.value}</M> bij op. Hiermee krijgen we <BM>T = {T.value} + {TConversion.value} = {Ts}.</BM></Par>
			<Par>De standaard eenheid van druk is Pascal. Om van bar naar Pascal te gaan gebruiken we een conversiefactor van <M>{pConversion}.</M> Hiermee wordt de druk <BM>p = {p} \cdot {pConversion} = {ps}.</BM></Par>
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
		return <Par>De specifieke gasconstante van helium is <M>R_s = {Rs}.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken via de gaswet het volume van het gas in de ballon.</Par>
			<StepInputArea>
				<QuantityInput fieldId="V" prefix={<M>V=</M>} label="Volume" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { ps, V, ms, Rs, Ts } }: Content['Solution']) {
		return <Par>De gaswet luidt <BM>pV = mR_sT.</BM> Om <M>V</M> hieruit op te lossen delen we beide kanten van de vergelijking door <M>p.</M> Het resultaat is <BM>V = \frac(mR_sT)(p) = \frac({ms.value} \cdot {Rs.value} \cdot {Ts.value})({ps.value}) = {V}.</BM> Om dit wat intuïtiever te krijgen kunnen we dit nog omrekenen naar liters: het is <M>{V.setUnit('l')}.</M> Dat is grofweg wat we zouden verwachten van een ballon.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
