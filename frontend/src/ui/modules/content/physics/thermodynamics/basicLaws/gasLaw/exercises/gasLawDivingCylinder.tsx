import { celsiusToKelvinOffset as TConversion, cubicMetersToLitersFactor as VConversion } from '@step-wise/physics-data'
import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.basicLaws.gasLaw.exercises.gasLawDivingCylinder
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { V, m, T } }: Content['Problem']) {
	return <>
		<Par>Een duiker heeft een duikfles van <M>{V}</M> op zijn rug, gevuld met <M>{m}</M> zuurstof. Bij een temperatuur van <M>{T}</M>, bereken de druk in de fles.</Par>
		<StepInputArea><QuantityInput fieldId="p" prefix={<M>p=</M>} label="Druk" /></StepInputArea>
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
					<Substep substep={2}><QuantityInput fieldId="ms" prefix={<M>m=</M>} label="Massa" /></Substep>
					<Substep substep={3}><QuantityInput fieldId="Ts" prefix={<M>T=</M>} label="Temperatuur" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { V, m, T, Vs, Ts } }: Content['Solution']) {
		return <>
			<Par>De standaard eenheid van volume is de kubieke meter. We gebruiken hierbij een conversiefactor van <M>{VConversion}.</M> Het volume is vervolgens <BM>V = \frac{V}{VConversion} = {Vs}.</BM></Par>
			<Par>De standaard eenheid van massa is de kilogram. De massa staat al in die eenheid, waardoor we gelijk <M>m = {m}</M> op kunnen schrijven.</Par>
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
		return <Par>De specifieke gasconstante van zuurstof is <M>R_s = {Rs}.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken via de gaswet de druk van het gas in de duikfles.</Par>
			<StepInputArea>
				<QuantityInput fieldId="p" prefix={<M>p=</M>} label="Druk" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { p, Vs, m, Rs, Ts } }: Content['Solution']) {
		return <Par>De gaswet zegt dat <BM>pV = mR_sT.</BM> Om <M>p</M> hieruit op te lossen delen we beide kanten van de vergelijking door <M>V.</M> Het resultaat is <BM>p = \frac(mR_sT)(V) = \frac({m.value} \cdot {Rs.value} \cdot {Ts.value})({Vs.value}) = {p}.</BM> Dit is gelijk aan <M>{p.setUnit('bar').setDecimals(0)}</M> wat reëel is voor een duikfles.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
