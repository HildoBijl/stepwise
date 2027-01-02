import type { FieldGradeReport } from '@step-wise/grading'
import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.basicLaws.poissonsLaw.exercises.poissonsLawCompressor
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { gas, V2, p1, p2 } }: Content['Problem']) {
	return <>
		<Par>Een compressor vult een drukvat met {Dutch[gas]}gas. Het drukvat heeft een volume van <M>{V2}.</M> De compressor comprimeert het {Dutch[gas]} van <M>{p1}</M> naar <M>{p2}.</M> Deze compressie is bij benadering isentroop, waardoor geldt <M>n = k.</M> Bereken het volume van het {Dutch[gas]}gas voor de compressie.</Par>
		<StepInputArea>
			<QuantityInput fieldId="V1" prefix={<M>V_(\rm in)=</M>} label="Volume" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Noem het ingestroomde gas "punt 1" en het uitgestroomde gas dat nu in het drukvat zit "punt 2". Zet alle gegeven waarden in eenheden waarmee we mogen rekenen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}>
						<QuantityInput fieldId="p1s" prefix={<M>p_1=</M>} label="Begindruk" />
						<QuantityInput fieldId="p2s" prefix={<M>p_2=</M>} label="Einddruk" />
					</Substep>
					<Substep substep={2}><QuantityInput fieldId="V2s" prefix={<M>V_2=</M>} label="Eindvolume" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1s, p2s, V2s } }: Content['Solution']) {
		return <>
			<Par>Wat druk betreft mogen we bij Poisson's wet rekenen met zowel bar als Pascal. Natuurlijk is het altijd veiliger om standaard eenheden (Pascal) te gebruiken, maar in dit geval mogen we dus ook met bar rekenen. We houden hier voor het gemak <M>p_1 = {p1s}</M> en <M>p_2 = {p2s}.</M></Par>
			<Par>Ook bij het volume mogen we rekenen met liters, in plaats van de standaard eenheid kubieke meters. We moeten dan wel onthouden dat de uitkomst van onze berekeningen ook in liters is. Dus rekenen we met <M>V_2 = {V2s}.</M></Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Zoek de <M>k</M>-waarde (verhouding van soortelijke warmten) op van het betreffende gas.</Par>
			<StepInputArea>
				<QuantityInput fieldId="k" prefix={<M>k =</M>} label={<span><M>k</M>-waarde</span>} requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { gas, k } }: Content['Solution']) {
		return <Par>De verhouding van soortelijke warmten van {Dutch[gas]} is <M>k = {k}.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Kies de juiste wet van Poisson. Welke is hier het handigst om te gebruiken?</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="eq" choices={[
					<M>pV^n=(\rm constant)</M>,
					<M>TV^(n-1)=(\rm constant)</M>,
					<M>\frac(T^n)(p^(n-1))=(\rm constant)</M>,
				]} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Bij dit probleem weten we de druk <M>p</M> en het volume <M>V</M>, maar niet de temperatuur <M>T.</M> We pakken dus de vergelijking zonder temperatuur: <BM>pV^n=(\rm constant).</BM></Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bereken via de gekozen wet van Poisson het volume voor de compressie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="V1" prefix={<M>V_1=</M>} label="Volume" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, V1, V2s, p1s, p2s } }: Content['Solution']) {
		return <Par>Poisson's wet zegt dat <M>pV^n=(\rm constant)</M> waardoor we mogen schrijven, <BM>p_1V_1^n = p_2V_2^n.</BM> We willen dit oplossen voor <M>V_1.</M> Delen door <M>p_1</M> geeft <BM>V_1^n = \frac(p_2)(p_1) \cdot V_2^n.</BM> Om de macht weg te krijgen doen we beide kanten van de vergelijking tot de macht <M>\frac(1)(n)</M> waarmee we uitkomen op
			<BM>V_1 = \left(\frac(p_2)(p_1) \cdot V_2^n\right)^(\frac(1)(n)) = \left(\frac(p_2)(p_1)\right)^(\frac(1)(n)) V_2 = \left(\frac{p2s.value}{p1s.value}\right)^(\frac(1)({k.value})) \cdot {V2s.value} = {V1}.</BM> Omdat we het volume <M>V_2</M> in liters hebben ingevuld, is de uitkomst <M>V_1</M> ook in liters. We kunnen dit eventueel nog omrekenen naar <M>{V1.setUnit('m^3')}</M> maar dat is niet per se nodig.</Par>
	},
}

// Feedback.
function checkMatchingUnits({ fieldReport }: { fieldReport: FieldGradeReport }) {
	return fieldReport.note?.code === 'differentPairedUnits' ? <span>De eenheden van <M>p_1</M> en <M>p_2</M> moeten gelijk zijn.</span> : undefined
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
	feedback: { fields: { p1s: [checkMatchingUnits], p2s: [checkMatchingUnits], eq: { defaultMessage: ({ optionCorrect }) => optionCorrect ? <span>Inderdaad! We weten <M>p</M> en <M>V</M>, wat dit de optimale vergelijking maakt om te gebruiken.</span> : <span>Dat lijkt me niet handig. We weten niets over de temperatuur <M>T</M>, en we hoeven hem ook niet te weten. Dus waarom wil je die in een vergelijking hebben?</span> } } },
})
