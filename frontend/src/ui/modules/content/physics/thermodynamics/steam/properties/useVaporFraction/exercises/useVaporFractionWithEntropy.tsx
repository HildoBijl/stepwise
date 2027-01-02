import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { M, BM } from '@step-wise/math-display'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.steam.properties.useVaporFraction.exercises.useVaporFractionWithEntropy
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { type, T, p, s } }: Content['Problem']) {
	return <>
		<Par>We bekijken een natte damp op <M>{type === 1 ? T : p}.</M> De specifieke entropie is <M>{s}.</M> Wat is de specifieke enthalpie?</Par>
		<StepInputArea>
			<QuantityInput fieldId="h" prefix={<M>h =</M>} label="Specifieke enthalpie" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem({ solution: { type } }: Content['Problem']) {
		return <>
			<Par>Zoek eerst de enthalpie en entropie op, voor de gegeven {type === 1 ? `temperatuur` : `druk`}, bij de vloeistoflijn en damplijn.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="hx0" prefix={<M>h_(x=0) =</M>} label="Specifieke enthalpie (vloeistoflijn)" />
					<QuantityInput fieldId="hx1" prefix={<M>h_(x=1) =</M>} label="Specifieke enthalpie (damplijn)" />
					<QuantityInput fieldId="sx0" prefix={<M>s_(x=0) =</M>} label="Specifieke entropie (vloeistoflijn)" />
					<QuantityInput fieldId="sx1" prefix={<M>s_(x=1) =</M>} label="Specifieke entropie (damplijn)" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { hx0, hx1, sx0, sx1 } }: Content['Solution']) {
		return <Par>We kunnen in de tabellen opzoeken dat <M>h_(x=0) = {hx0},</M> <M>h_(x=1) = {hx1},</M> <M>s_(x=0) = {sx0},</M> <M>s_(x=1) = {sx1}.</M></Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Gegeven de specifieke entropie en de zojuist opgezochte waarden <M>s_(x=0)</M> en <M>s_(x=1),</M> bereken de dampfractie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="x" prefix={<M>x =</M>} label="Dampfractie" requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { s, sx0, sx1, x } }: Content['Solution']) {
		return <Par>We bekijken hoe ver <M>s</M> zit, op het interval van <M>s_(x=0)</M> tot <M>s_(x=1).</M> Dit is op een deel van <BM>x = \frac(s - s_(x=0))(s_(x=1) - s_(x=0)) = \frac({s.value} - {sx0.value})({sx1.value} - {sx0.value}) = {x}.</BM> Dit is ook de dampfractie: het deel van het vloeibare water dat inmiddels in gasvormig stoom is omgezet.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Gegeven de dampfractie en de zojuist opgezochte waarden <M>h_(x=0)</M> en <M>h_(x=1),</M> bereken de specifieke enthalpie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h" prefix={<M>h =</M>} label="Specifieke enthalpie" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, hx0, hx1, h } }: Content['Solution']) {
		return <Par>We weten dat de enthalpie op een deel <M>x</M> zit, van <M>h_(x=0)</M> naar <M>h_(x=1).</M> De enthalpie is dus <BM>h = h_(x=0) + x \left(h_(x=1) - h_(x=0)\right) = {hx0.value} + {x.value} \cdot \left({hx1.value} - {hx0.value}\right) = {h}.</BM> Dit is de specifieke enthalpie die we moesten berekenen.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
