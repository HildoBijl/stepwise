import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateWithEnthalpy.exercises.calculateWithEnthalpyBoiler
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { Q, m } }: Content['Problem']) {
	return <>
		<Par>We meten een dag lang een CV-ketel in een huis door. Gedurende deze dag is er <M>{m}</M> aan water doorgestroomd. Dit water heeft in totaal <M>{Q}</M> aan warmte toegevoerd gekregen. Ga ervan uit dat deze warmte gelijkmatig aan het water is toegevoerd: elke liter water is evenveel verwarmd. De verwarming gebeurt op constant druk. Wat is de specifieke enthalpietoename van het water, vanwege deze verwarming?</Par>
		<StepInputArea>
			<QuantityInput fieldId="dh" prefix={<M>\Delta h=</M>} label="Specifieke enthalpietoename" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken de toegevoerde specifieke warmte.</Par>
			<StepInputArea>
				<QuantityInput fieldId="q" prefix={<M>q=</M>} label="Toegevoerde specifieke warmte" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Qs, m, c, dT, q } }: Content['Solution']) {
		return <Par>De toegevoerde specifieke warmte is de warmte die is toegevoerd per kilogram water. Er is in totaal <M>{Qs}</M> toegevoerd aan <M>{m}</M> water. Per kilogram is dit dus <BM>q = \frac(Q)(m) = \frac{Qs.value}{m.value} = {q}.</BM> Eventueel kunnen we nog berekenen dat dit overeenkomt met een temperatuurstoename van <BM>\Delta T = \frac(q)(c) = \frac{q.value}{c.value} = {dT},</BM> wat een realistische temperatuurstoename is van water in een CV-ketel.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Vind de specifieke technische arbeid bij dit isobare verwarmingsproces.</Par>
			<StepInputArea>
				<QuantityInput fieldId="wt" prefix={<M>w_t =</M>} label="Specifieke arbeid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { wt } }: Content['Solution']) {
		return <>
			<Par>Bij een isobaar proces geldt altijd dat de technische arbeid nul is. Oftewel, <M>w_t = {wt}.</M></Par>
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
			<Par>De eerste hoofdwet voor open systemen zegt direct dat <BM>\Delta h = q - w_t = {q.value} - {wt.value} = {dh}.</BM> De toename in enthalpie is dus exact gelijk aan de toegevoerde warmte, wat logisch is. Immers, je kunt enthalpie zien als een vorm van "inwendige energie" (waar ook rekening gehouden wordt met druk) en als bij gelijke druk warmte aan water wordt toegevoerd, dan gaat al deze warmte als energie in het water zitten.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
