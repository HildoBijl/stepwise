import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, SubHead } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateWithInternalEnergy.exercises.calculateWithInternalEnergyBalloon
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p, V1, V2 } }: Content['Problem']) {
	return <>
		<Par>Een met helium gevulde ballon met druk <M>{p}</M> en volume <M>{V1}</M> wordt verwarmd. Hierdoor stijgt het volume tot <M>{V2}.</M> Neem aan dat de druk constant blijft. Bereken de verandering van de inwendige energie van het helium in de ballon.</Par>
		<StepInputArea>
			<QuantityInput fieldId="dU" prefix={<M>\Delta U=</M>} label={<span>Verandering in <M>U</M></span>} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken de toegevoerde warmte <M>Q</M> en door het helium geleverde arbeid <M>W.</M></Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="Q" prefix={<M>Q =</M>} label={<span><M>Q</M></span>} />
					<QuantityInput fieldId="W" prefix={<M>W =</M>} label={<span><M>W</M></span>} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, p, V1s, V2s, Q, W } }: Content['Solution']) {
		return <>
			<Par>De verwarming vindt op gelijke druk plaats, waardoor we met een isobaar proces te maken hebben. Het gebruikte medium is helium, met <M>k = {k}.</M> Bij dit proces valt de toegevoerde warmte te berekenen via
				<BM>Q = \frac(k)(k-1) p\left(V_2 - V_1\right) = \frac({k})({k} - 1) \cdot {p.value} \cdot \left({V2s.value} - {V1s.value}\right) = {Q}.</BM>
				Net zo volgt de door het helium geleverde arbeid als
				<BM>W = p\left(V_2 - V_1\right) = {p.value} \cdot \left({V2s.value} - {V1s.value}\right) = {W}.</BM>
				Beiden zijn positief, waarbij vooral <M>Q</M> groot is. Dit klopt met wat we intuïtief zouden verwachten: we voegen veel warmte toe, maar het helium gebruikt een deel van deze energie als arbeid om de ballon verder uit te rekken.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken via de eerste hoofdwet de verandering <M>\Delta U</M> in inwendige energie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dU" prefix={<M>\Delta U=</M>} label={<span>Verandering in <M>U</M></span>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, ps, V1s, V2s, Q, W, dU } }: Content['Solution']) {
		return <>
			<Par>De eerste hoofdwet zegt dat <M>Q = \Delta U + W.</M> Hieruit volgt direct dat <BM>\Delta U = Q - W = {Q.value} - {W.value} = {dU}.</BM>
				Omdat we veel warmte aan het gas toegevoegd hebben is deze waarde positief.</Par>
			<SubHead>Short-cut</SubHead>
			<Par>We hadden dit gehele probleem ook kunnen oplossen zonder eerst <M>Q</M> en <M>W</M> te berekenen, maar door de formules ervoor samen te voegen. We weten namelijk al dat voor isobare processen geldt,
				<BMList>
					<BMPart>Q = \frac(k)(k-1) p\left(V_2 - V_1\right),</BMPart>
					<BMPart>W = p\left(V_2 - V_1\right).</BMPart>
				</BMList>
				We kunnen hiermee <M>\Delta U</M> schrijven als
				<BM>\Delta U = Q - W = \left(\frac(k)(k-1) - 1\right)p\left(V_2 - V_1\right) = \frac(1)(k-1) p\left(V_2 - V_1\right).</BM>
				Deze formule geldt altijd voor isobare processen. Getallen invullen geeft
				<BM>\Delta U = \frac(1)({k}-1) \cdot {ps.value} \cdot \left({V2s.value} - {V1s.value}\right) = {dU}.</BM>
				Via handig omschrijven van formules hadden we ons dus wat rekenwerk kunnen besparen.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
