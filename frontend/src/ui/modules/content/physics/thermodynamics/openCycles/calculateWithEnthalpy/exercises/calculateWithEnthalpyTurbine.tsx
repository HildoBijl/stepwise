import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateWithEnthalpy.exercises.calculateWithEnthalpyTurbine
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { P, mdot } }: Content['Problem']) {
	return <>
		<Par>Een stoomturbine levert een vermogen van <M>{P}.</M> Dit gebeurt via stoom dat met <M>{mdot}</M> langsstroomt. Ga ervan uit dat de turbine isentropisch werkt. Vanwege deze arbeidsproductie verandert de specifieke enthalpie <M>h</M> van de stoom. Bereken deze specifieke enthalpieverandering.</Par>
		<StepInputArea>
			<QuantityInput fieldId="dh" prefix={<M>\Delta h=</M>} label="Specifieke enthalpietoename" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken via de gegeven getallen de specifieke arbeid die de stoom levert.</Par>
			<StepInputArea>
				<QuantityInput fieldId="wt" prefix={<M>w_t=</M>} label="Geleverde specifieke arbeid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Ps, mdot, wt } }: Content['Solution']) {
		return <Par>Het vermogen is <M>P = {Ps}.</M> Om van vermogen (arbeid per seconde) naar specifieke arbeid (arbeid per kilogram) te gaan gebruiken we <M>P = \dot(m) w_t.</M> Dit oplossen voor <M>w_t</M> geeft <BM>w_t = \frac(P)(\dot(m)) = \frac{Ps.value}{mdot.value} = {wt}.</BM> Dit is de specifieke arbeid die de stoom in de turbine levert.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Vind de toegevoerde specifieke warmte bij dit isentrope proces.</Par>
			<StepInputArea>
				<QuantityInput fieldId="q" prefix={<M>q =</M>} label="Specifieke warmte" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { q } }: Content['Solution']) {
		return <>
			<Par>Bij een isentroop proces wordt per definitie geen warmte toegevoerd. Oftewel, <M>q = {q}.</M></Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken aan de hand van de eerste hoofdwet de toename in specifieke enthalpie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dh" prefix={<M>\Delta h =</M>} label="Specifieke enthalpietoename" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { q, wt, dh } }: Content['Solution']) {
		return <>
			<Par>De eerste hoofdwet voor open systemen zegt direct dat <BM>\Delta h = q - w_t = {q.value} - {wt.value} = {dh}.</BM> Het minteken is belangrijk: die geeft aan dat de enthalpie afneemt. Dit is logisch: de stoom verricht arbeid en verliest daarmee dus energie. Dit resulteert in een afname van de enthalpie.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
