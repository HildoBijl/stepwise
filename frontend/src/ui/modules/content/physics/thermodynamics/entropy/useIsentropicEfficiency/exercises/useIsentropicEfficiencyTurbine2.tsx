import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.entropy.useIsentropicEfficiency.exercises.useIsentropicEfficiencyTurbine2
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { h1, h2p, etaio } }: Content['Problem']) {
	return <>
		<Par>Een turbine in een stoominstallatie gebruikt stoom om arbeid te genereren. Dit gebeurt niet isentroop. Bij een isentroop proces zou de specifieke enthalpie van de stoom dalen van <M>{h1}</M> naar <M>{h2p}.</M> Nu is er echter een isentropisch rendement van <M>{etaio}</M> van toepassing. Bereken in dit geval de specifieke enthalpie die de stoom werkelijk heeft bij het verlaten van de turbine.</Par>
		<StepInputArea>
			<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie na turbine" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken de specifieke technische arbeid die de stoom in de turbine levert voor het theoretische isentrope geval.</Par>
			<StepInputArea>
				<QuantityInput fieldId="wti" prefix={<M>w_(t_i)=</M>} label="Theoretische specifieke technische arbeid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { h1, h2p, wti } }: Content['Solution']) {
		return <>
			<Par>In een turbine wordt geen warmte toegevoerd of afgevoerd, waardoor <M>q = 0.</M> De technische arbeid volgt vanuit de eerste hoofdwet als
				<BM>w_t = q - \Delta h = -\left(h_2 - h_1\right) = h_1 - h_2.</BM>
				Dit geldt zowel voor het theoretische isentrope geval als voor de werkelijkheid. Voor het theoretische geval vinden we zo
				<BM>w_(t_i) = h_1 - h_(2') = {h1.value} - {h2p.value} = {wti}.</BM>
			</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken via het isentropisch rendement de werkelijke specifieke technische arbeid die de stoom in de turbine levert.</Par>
			<StepInputArea>
				<QuantityInput fieldId="wt" prefix={<M>w_t=</M>} label="Specifieke technische arbeid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { wti, wt, etai } }: Content['Solution']) {
		return <>
			<Par>In een turbine is de werkelijk geleverde arbeid altijd kleiner dan de in theorie haalbare technische arbeid. Het isentropisch rendement van een turbine is dus gedefinieerd als <BM>\eta_i = \frac(w_t)(w_(t_i)).</BM> Dit oplossen voor <M>w_t</M> geeft <BM>w_t = \eta_i w_(t_i) = {etai.value} \cdot {wti.value} = {wt}.</BM> Dit is inderdaad ietsje kleiner dan de specifieke technische arbeid in het isentropische geval.</Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken aan de hand van de specifieke technische arbeid de enthalpie die de stoom bij het verlaten van de turbine heeft.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie na turbine" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { wt, h1, h2 } }: Content['Solution']) {
		return <Par>Er geldt nog steeds <BM>w_t = h_1 - h_2.</BM> De oplossing voor <M>h_2</M> volgt als <BM>h_2 = h_1 - w_t = {h1.value} - {wt.value} = {h2}.</BM> Dit is ietsje groter dan <M>h_(2')</M> wat logisch is.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
