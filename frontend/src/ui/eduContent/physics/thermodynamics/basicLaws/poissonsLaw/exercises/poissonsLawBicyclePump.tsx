import type { FieldGradeReport } from '@step-wise/grading'
import { celsiusToKelvinOffset as TConversion } from '@step-wise/physics-data'
import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.basicLaws.poissonsLaw.exercises.poissonsLawBicyclePump
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { n, T1, V1, V2 } }: Content['Problem']) {
	return <>
		<Par>We drukken de hendel van een fietspomp in. Bij aanvang is het volume van de lucht in de fietspomp <M>{V1}.</M> De temperatuur van de lucht is <M>{T1}.</M> Na het indrukken is het interne volume <M>{V2}.</M> Bereken de temperatuur van de lucht na deze compressie.</Par>
		<Par>Ga ervan uit dat de druk nog niet voldoende is om het ventiel open te laten gaan; er is dus nog geen lucht weggestroomd. Ga er ook van uit dat het proces <em>niet</em> isentropisch verloopt: er stroomt een beetje warmte weg. Gebruik een procescoëfficiënt van <M>n={n}.</M></Par>
		<StepInputArea>
			<QuantityInput fieldId="T2" prefix={<M>T_(\rm eind)=</M>} label="Temperatuur" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Noem de beginsituatie "punt 1" en de eindsituatie "punt 2". Zet alle gegeven waarden in eenheden waarmee we mogen rekenen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="T1s" prefix={<M>T_1=</M>} label="Begintemperatuur" /></Substep>
					<Substep substep={2}>
						<QuantityInput fieldId="V1s" prefix={<M>V_1=</M>} label="Beginvolume" />
						<QuantityInput fieldId="V2s" prefix={<M>V_2=</M>} label="Eindvolume" />
					</Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, V1, V2, T1s } }: Content['Solution']) {
		return <>
			<Par>De standaard eenheid van temperatuur is de Kelvin. Om van graden Celsius naar Kelvin te gaan tellen we er <M>{TConversion.value}</M> bij op. Hiermee krijgen we <BM>T_1 = {T1.value} + {TConversion.value} = {T1s}.</BM></Par>
			<Par>Wat volumes betreft mogen we bij Poisson's wet rekenen met liters! Natuurlijk is het altijd prima (veiliger) om standaard eenheden (kubieke meters) te gebruiken, maar in dit geval is het dus ook OK (makkelijker) om gebruik te maken van <M>V_1 = {V1}</M> en <M>V_2 = {V2}.</M></Par>
		</>
	},
}

// Step 2.
const step2 = {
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
		return <Par>Bij dit probleem weten we de temperatuur <M>T</M> en het volume <M>V</M>, maar niet de druk <M>p.</M> We pakken dus de vergelijking zonder druk: <BM>TV^(n-1)=(\rm constant).</BM></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken via de gekozen wet van Poisson de temperatuur na de compressie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T2" prefix={<M>T_2=</M>} label="Temperatuur" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { n, T1, T1s, T2, V1, V2 } }: Content['Solution']) {
		return <Par>Poisson's wet zegt dat <M>TV^(n-1)=(\rm constant)</M> waardoor we mogen schrijven, <BM>T_1V_1^(n-1)=T_2V_2^(n-1).</BM> We willen dit oplossen voor <M>T_2.</M> Delen door <M>V_2^(n-1)</M> geeft <BM>T_2 = T_1 \cdot \frac(V_1^(n-1))(V_2^(n-1)) = T_1 \left(\frac(V_1)(V_2)\right)^(n-1) = {T1s.value} \cdot \left(\frac{V1.value}{V2.value}\right)^({n}-1) = {T2}.</BM> Dit komt overeen met een temperatuur van <M>{T2.setUnit('degC').setDecimals(0)}</M>, wat een best redelijke opwarming is. In de praktijk stroomt deze warmte echter snel genoeg weg via de behuizing van de fietspomp.</Par>
	},
}

// Feedback.
function checkMatchingUnits({ fieldReport }: { fieldReport: FieldGradeReport }) {
	return fieldReport.note?.code === 'differentPairedUnits' ? <span>De eenheden van <M>V_1</M> en <M>V_2</M> moeten gelijk zijn.</span> : undefined
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: { fields: { V1s: [checkMatchingUnits], V2s: [checkMatchingUnits], eq: { defaultMessage: ({ optionCorrect }) => optionCorrect ? <span>Inderdaad! We weten <M>T</M> en <M>V</M>, wat dit de optimale vergelijking maakt om te gebruiken.</span> : <span>Dat lijkt me niet handig. We weten niets over de druk <M>p</M>, en we hoeven hem ook niet te weten. Dus waarom wil je die in een vergelijking hebben?</span> } } },
})
