import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateWithEnthalpy.exercises.calculateWithEnthalpyCompressor
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { T1, T2, wt } }: Content['Problem']) {
	return <>
		<Par>Een axiale compressor comprimeert lucht. De specifieke technische arbeid hierbij is <M>w_t = {wt}.</M> Dat wil zeggen, er wordt <M>{wt.abs()}</M> aan specifieke technische arbeid <em>uitgeoefend op de lucht</em>.</Par>
		<Par>De compressie verloopt niet isentroop: er wordt warmte afgevoerd naar de omgeving. Om uit te vinden hoeveel warmte er precies afgevoerd wordt, wordt de temperatuur van de ingezogen en geleverde lucht gemeten. De ingaande lucht is <M>{T1}</M> en de uitgaande lucht is <M>{T2}.</M> Wat is de specifieke <em>toegevoerde</em> warmte tijdens dit compressieproces?</Par>
		<StepInputArea>
			<QuantityInput fieldId="q" prefix={<M>q=</M>} label="Toegevoerde specifieke warmte" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken aan de hand van de temperaturen de toename in specifieke enthalpie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dh" prefix={<M>\Delta h=</M>} label="Specifieke enthalpietoename" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { cp, T1, T2, dh } }: Content['Solution']) {
		return <Par>De verandering van specifieke enthalpie <M>\Delta h</M> kun je, bij ideale gassen als lucht, direct uit de temperatuur berekenen. Dit gaat via <BM>\Delta h = c_p \Delta T = c_p \left(T_2 - T_1\right) = {cp.value} \cdot \left({T2.value} - {T1.value}\right) = {dh}.</BM> Onthoud: deze verandering kun je zien als de "toename in inwendige energie inclusief energie vanuit druk."</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken via de eerste hoofdwet de tijdens het proces toegevoerde specifieke warmte <M>q.</M></Par>
			<StepInputArea>
				<QuantityInput fieldId="q" prefix={<M>q =</M>} label="Toegevoerde specifieke warmte" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { wts, dh, q } }: Content['Solution']) {
		return <>
			<Par>De eerste hoofdwet zegt <M>\Delta h = q - w_t.</M> Dit oplossen voor de specifieke toegevoerde warmte <M>q</M> geeft <BM>q = \Delta h + w_t = {dh.value} {wts.value.texWithSign} = {q}.</BM> Merk op: de toegevoerde warmte is negatief omdat er warmte afgevoerd wordt. Het is conventie om het altijd over de toegevoerde warmte te hebben, en daarom is het cruciaal om dit minteken te vermelden.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
