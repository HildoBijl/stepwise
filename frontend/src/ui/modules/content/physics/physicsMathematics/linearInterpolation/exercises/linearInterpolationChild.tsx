import { M, BM } from '@step-wise/math-display'
import { QuantityInput, PrecisionNumberInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.physicsMathematics.linearInterpolation.exercises.linearInterpolationChild
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { type, h1, h2, W1, W2, h, W } }: Content['Problem']) {
	return type === 1 ? <>
		<Par>We bekijken een opgroeiend kind. Op een bepaald moment meten we het kind op: het gewicht is <M>{W1}</M> en de hoogte is <M>{h1}</M> groot. Enkele jaren later meten we opnieuw en vinden we <M>{W2}</M> en <M>{h2}</M>. Hoeveel woog het kind toen het <M>{h}</M> groot was? Ga uit van een lineair verband tussen hoogte en gewicht.</Par>
		<StepInputArea>
			<QuantityInput fieldId="W" prefix={<M>W =</M>} label={<span>Gewicht bij <M>{h}</M></span>} />
		</StepInputArea>
	</> : <>
		<Par>We bekijken de manier waarop een kind groeit. Op een bepaald moment meten we het kind op: het gewicht is <M>{W1}</M> en de hoogte is <M>{h1}</M> groot. Enkele jaren later meten we opnieuw en vinden we <M>{W2}</M> en <M>{h2}</M>. Hoe groot was het kind toen het <M>{W}</M> woog? Ga uit van een lineair verband tussen hoogte en gewicht.</Par>
		<StepInputArea>
			<QuantityInput fieldId="h" prefix={<M>h =</M>} label={<span>Hoogte bij <M>{W}</M></span>} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem({ solution: { type, h1, h2, W1, W2, h, W } }: Content['Problem']) {
		return type === 1 ? <>
			<Par>Bereken op welk deel <M>x</M> de hoogte <M>{h}</M> ligt, ten opzichte van de stijging van <M>{h1}</M> naar <M>{h2}.</M></Par>
			<StepInputArea>
				<PrecisionNumberInput fieldId="x" prefix={<M>x=</M>} label="Deel van de hoogtestijging" />
			</StepInputArea>
		</> : <>
			<Par>Bereken op welk deel <M>x</M> het gewicht <M>{W}</M> ligt, ten opzichte van de toename van <M>{W1}</M> tot <M>{W2}.</M></Par>
			<StepInputArea>
				<PrecisionNumberInput fieldId="x" prefix={<M>x=</M>} label="Deel van de gewichtstoename" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { type, h1, h2, W1, W2, x, h, W } }: Content['Solution']) {
		return type === 1 ? <>
			<Par>
				De hoogtestijging sinds de eerste meting is
				<BM>h - h_1 = {h.value} - {h1.value} = {h.subtract(h1)}.</BM>
				De totale hoogtestijging tussen de metingen is
				<BM>h_2 - h_1 = {h2.value} - {h1.value} = {h2.subtract(h1)}.</BM>
				Het deel van de eerste, ten opzichte van de tweede, is
				<BM>x = \frac(h - h_1)(h_2 - h_1) = \frac({h.value} - {h1.value})({h2.value} - {h1.value}) = \frac{h.subtract(h1).value}{h2.subtract(h1).value} = {x}.</BM>
				Dit is dus het deel van de hoogtestijging.
			</Par>
		</> : <>
			<Par>De gewichtstoename sinds de eerste meting is
				<BM>W - W_1 = {W.value} - {W1.value} = {W.subtract(W1)}.</BM>
				De totale gewichtstoename tussen de metingen is
				<BM>W_2 - W_1 = {W2.value} - {W1.value} = {W2.subtract(W1)}.</BM>
				Het deel van de eerste, ten opzichte van de tweede, is
				<BM>x = \frac(W - W_1)(W_2 - W_1) = \frac({W.value} - {W1.value})({W2.value} - {W1.value}) = \frac{W.subtract(W1).value}{W2.subtract(W1).value} = {x}.</BM>
				Dit is dus het deel van de gewichtstoename.
			</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem({ solution: { type, h1, h2, W1, W2, h, W } }: Content['Problem']) {
		return type === 1 ? <>
			<Par>Uitgaande van dat ook dit deel van de gewichtstoename plaats heeft gevonden, bepaal het gewicht. Merk op dat het gewicht bij de eerste meting <M>{W1}</M> was en bij de tweede <M>{W2}.</M></Par>
			<StepInputArea>
				<QuantityInput fieldId="W" prefix={<M>W =</M>} label={<span>Gewicht bij <M>{h}</M></span>} />
			</StepInputArea>
		</> : <>
			<Par>Uitgaande van dat ook dit deel van de hoogtestijging plaats heeft gevonden, bepaal de hoogte. Merk op dat de hoogte bij de eerste meting <M>{h1}</M> was en bij de tweede <M>{h2}.</M></Par>
			<StepInputArea>
				<QuantityInput fieldId="h" prefix={<M>h =</M>} label={<span>Hoogte bij <M>{W}</M></span>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { type, h1, h2, W1, W2, x, h, W } }: Content['Solution']) {
		return type === 1 ?
			<Par>
				We hebben <M>{x}</M> deel van de gewichtstoename. De gehele gewichtstoename tussen de twee metingen is
				<BM>W_2 - W_1 = {W2.value} - {W1.value} = {W2.subtract(W1)}.</BM>
				Een deel <M>{x}</M> hiervan is
				<BM>x \left(W_2 - W_1\right) = {x} \cdot \left({W2.value} - {W1.value}\right) = {W2.subtract(W1).multiply(x)}.</BM>
				Dit is de toename sinds de eerste meting. Het gewicht zelf is dus
				<BM>W = W_1 + x \left(W_2 - W_1\right) = {W1.value} + {x} \cdot \left({W2.value} - {W1.value}\right) = {W}.</BM>
				Als controle kunnen we kijken of dit tussen de <M>{W1}</M> en de <M>{W2}</M> in ligt: dat doet het inderdaad.
			</Par> :
			<Par>
				We hebben <M>{x}</M> deel van de hoogtestijging. De gehele hoogtestijging tussen de twee metingen is
				<BM>h_2 - h_1 = {h2.value} - {h1.value} = {h2.subtract(h1)}.</BM>
				We hebben slechts een deel <M>{x}</M> hiervan, wat overeenkomt met een toename van
				<BM>x \left(h_2 - h_1\right) = {x} \cdot \left({h2.value} - {h1.value}\right) = {h2.subtract(h1).multiply(x)}.</BM>
				Dit is de stijging sinds de eerste meting. De hoogte zelf is dus
				<BM>h = h_1 + x \left(h_2 - h_1\right) = {h1.value} + {x} \cdot \left({h2.value} - {h1.value}\right) = {h}.</BM>
				Als controle kunnen we kijken of dit tussen de <M>{h1}</M> en de <M>{h2}</M> in ligt: dat doet het inderdaad.
			</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
