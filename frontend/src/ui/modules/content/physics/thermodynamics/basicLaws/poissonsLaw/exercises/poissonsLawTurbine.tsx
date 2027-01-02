import type { FieldGradeReport } from '@step-wise/grading'
import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.basicLaws.poissonsLaw.exercises.poissonsLawTurbine
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1, p2, T1 } }: Content['Problem']) {
	return <>
		<Par>In de motor van een vliegtuig wordt in de verbrandingskamer de lucht verwarmd tot <M>{T1}.</M> Dit gebeurt op een druk van <M>{p1}.</M> Vervolgens gaat de lucht door de turbine, waarna het weer naar buiten stroomt op <M>{p2}.</M> De turbine is bij benadering isentroop, waardoor geldt <M>n = k.</M> Bereken de temperatuur van de uitstromende lucht.</Par>
		<StepInputArea>
			<QuantityInput fieldId="T2" prefix={<M>T_(\rm uit)=</M>} label="Temperatuur" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Noem de lucht die de turbine ingaat "punt 1" en lucht die de turbine uitstroomt "punt 2". Zet alle gegeven waarden in eenheden waarmee we mogen rekenen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="T1s" prefix={<M>T_1=</M>} label="Begintemperatuur" /></Substep>
					<Substep substep={2}>
						<QuantityInput fieldId="p1s" prefix={<M>p_1=</M>} label="Begindruk" />
						<QuantityInput fieldId="p2s" prefix={<M>p_2=</M>} label="Einddruk" />
					</Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1s, p2s, T1s } }: Content['Solution']) {
		return <>
			<Par>De temperatuur staat al in standaard eenheden (Kelvin) waardoor we direct <M>T_1 = {T1s}</M> kunnen noteren.</Par>
			<Par>Wat druk betreft mogen we bij Poisson's wet rekenen met zowel bar als Pascal. Natuurlijk is het altijd veiliger om standaard eenheden (Pascal) te gebruiken, maar in dit geval mogen we dus ook met bar rekenen. We houden hier voor het gemak <M>p_1 = {p1s}</M> en <M>p_2 = {p2s}.</M></Par>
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
	Solution({ solution: { k } }: Content['Solution']) {
		return <Par>De turbine gebruikt gewone lucht, zoals we dat overal om ons heen hebben. Voor deze lucht geldt <M>k = {k}.</M></Par>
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
		return <Par>Bij dit probleem weten we de druk <M>p</M> en de temperatuur <M>T</M>, maar niet het volume <M>V.</M> We pakken dus de vergelijking zonder volume: <BM>\frac(T^n)(p^(n-1))=(\rm constant).</BM></Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bereken via de gekozen wet van Poisson de temperatuur na de turbine.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T2" prefix={<M>T_2=</M>} label="Temperatuur" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, p1s, p2s, T1s, T2 } }: Content['Solution']) {
		return <Par>Poisson's wet zegt dat <M>\frac(T^n)(p^(n-1))=(\rm constant)</M> waardoor we mogen schrijven, <BM>\frac(T_1^n)(p_1^(n-1)) = \frac(T_2^n)(p_2^(n-1)).</BM> We willen dit oplossen voor <M>T_2.</M> Vermenigvuldigen met <M>p_2^(n-1)</M> geeft <BM>T_2^n = \frac(p_2^(n-1))(p_1^(n-1)) \cdot T_1^n = \left(\frac(p_2)(p_1)\right)^(n-1) \cdot T_1^n.</BM> Om de macht weg te krijgen doen we beide kanten van de vergelijking tot de macht <M>\frac(1)(n)</M> waarmee we uitkomen op <BM>T_2 = \left(\left(\frac(p_2)(p_1)\right)^(n-1) \cdot T_1^n\right)^(\frac(1)(n)) = \left(\frac(p_2)(p_1)\right)^(\frac(n-1)(n)) \cdot T_1 = \left(\frac{p2s.value}{p1s.value}\right)^(\frac({k.value}-1)({k.value})) \cdot {T1s.value} = {T2}.</BM> Ter referentie: dit komt neer op <M>{T2.setUnit('degC').setDecimals(0)}</M>, wat redelijk warm is. Deze hitte is de reden waarom de uitlaat van een vliegtuigmotor vaak zo lijkt te glimmeren.</Par>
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
	feedback: { fields: { p1s: [checkMatchingUnits], p2s: [checkMatchingUnits], eq: { defaultMessage: ({ optionCorrect }) => optionCorrect ? <span>Inderdaad! We weten <M>p</M> en <M>T</M>, wat dit de optimale vergelijking maakt om te gebruiken.</span> : <span>Dat lijkt me niet handig. We weten niets over het volume <M>V</M>, en we hoeven hem ook niet te weten. Dus waarom wil je die in een vergelijking hebben?</span> } } },
})
