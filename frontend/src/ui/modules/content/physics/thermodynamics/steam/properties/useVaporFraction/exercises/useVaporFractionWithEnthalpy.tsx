import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { M, BM } from '@step-wise/math-display'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.steam.properties.useVaporFraction.exercises.useVaporFractionWithEnthalpy
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { type, T, p, h } }: Content['Problem']) {
	return <>
		<Par>We bekijken een natte damp op <M>{type === 1 ? T : p}.</M> De specifieke enthalpie is <M>{h}.</M> Wat is de specifieke entropie?</Par>
		<StepInputArea>
			<QuantityInput fieldId="s" prefix={<M>s =</M>} label="Specifieke entropie" />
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
			<Par>Gegeven de specifieke enthalpie en de zojuist opgezochte waarden <M>h_(x=0)</M> en <M>h_(x=1),</M> bereken de dampfractie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="x" prefix={<M>x =</M>} label="Dampfractie" requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { h, hx0, hx1, x } }: Content['Solution']) {
		return <Par>We bekijken hoe ver <M>h</M> zit, op het interval van <M>h_(x=0)</M> tot <M>h_(x=1).</M> Dit is op een deel van <BM>x = \frac(h - h_(x=0))(h_(x=1) - h_(x=0)) = \frac({h.value} - {hx0.value})({hx1.value} - {hx0.value}) = {x}.</BM> Dit is ook de dampfractie: het deel van het vloeibare water dat inmiddels in gasvormig stoom is omgezet.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Gegeven de dampfractie en de zojuist opgezochte waarden <M>s_(x=0)</M> en <M>s_(x=1),</M> bereken de specifieke entropie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="s" prefix={<M>s =</M>} label="Specifieke entropie" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { x, sx0, sx1, s } }: Content['Solution']) {
		return <Par>We weten dat de entropie op een deel <M>x</M> zit, van <M>s_(x=0)</M> naar <M>s_(x=1).</M> De entropie is dus <BM>s = s_(x=0) + x \left(s_(x=1) - s_(x=0)\right) = {sx0.value} + {x.value} \cdot \left({sx1.value} - {sx0.value}\right) = {s}.</BM> Dit is de specifieke entropie die we moesten berekenen.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
