import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.entropy.useIsentropicEfficiency.exercises.useIsentropicEfficiencyTurbine1
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { h1, h2p, h2 } }: Content['Problem']) {
	return <>
		<Par>Een turbine in een stoominstallatie gebruikt stoom om arbeid te genereren. Bij dit proces daalt de specifieke enthalpie van de stoom van <M>{h1}</M> naar <M>{h2}.</M> De turbine werkt niet isentroop: als deze wel isentroop zou werken zou de enthalpie dalen tot <M>{h2p}.</M> Bereken het isentropisch rendement van de turbine.</Par>
		<StepInputArea>
			<QuantityInput fieldId="etai" prefix={<M>\eta_i =</M>} label="Isentropisch rendement" requireUnit={false} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken de specifieke technische arbeid die de stoom in de turbine levert, zowel voor het theoretische isentrope geval als in werkelijkheid.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="wti" prefix={<M>w_(t_i)=</M>} label="Theoretische specifieke technische arbeid" />
					<QuantityInput fieldId="wt" prefix={<M>w_t=</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { h1, h2p, h2, wti, wt } }: Content['Solution']) {
		return <>
			<Par>In een turbine wordt geen warmte toegevoerd of afgevoerd, waardoor <M>q = 0.</M> De technische arbeid volgt vanuit de eerste hoofdwet als
				<BM>w_t = q - \Delta h = -\left(h_2 - h_1\right) = h_1 - h_2.</BM>
				Dit geldt zowel voor het theoretische isentrope geval als voor de werkelijkheid. Zo vinden we
				<BMList>
					<BMPart>w_(t_i) = h_1 - h_(2') = {h1.value} - {h2p.value} = {wti},</BMPart>
					<BMPart>w_t = h_1 - h_2 = {h1.value} - {h2.value} = {wt}.</BMPart>
				</BMList>
				Merk op dat de werkelijke technische arbeid kleiner is dan de technische arbeid in het optimale geval. Dit is logisch: als er frictie aanwezig is, levert een turbine minder arbeid.
			</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken het isentropisch rendement door de theoretische isentrope situatie met de werkelijkheid te vergelijken.</Par>
			<StepInputArea>
				<QuantityInput fieldId="etai" prefix={<M>\eta_i =</M>} label="Isentropisch rendement" requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { wt, wti, etai } }: Content['Solution']) {
		return <Par>Het isentropisch rendement is altijd een getal tussen de <M>0</M> en de <M>1.</M> We moeten bij een turbine dus de werkelijke technische arbeid (het kleinere getal) delen door de theoretische technische arbeid (het grotere getal). Zo vinden we <BM>\eta_i = \frac(w_t)(w_(t_i)) = \frac{wt.value}{wti.value} = {etai}.</BM> Een isentropisch rendement van <M>{etai.setUnit('%')}</M> is redelijk reëel voor een turbine.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
