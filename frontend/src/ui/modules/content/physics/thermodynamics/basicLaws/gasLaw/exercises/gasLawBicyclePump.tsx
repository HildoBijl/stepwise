import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, SubHead } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.basicLaws.gasLaw.exercises.gasLawBicyclePump
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1, p2, V1, V2, T1 } }: Content['Problem']) {
	return <>
		<Par>Een fietspomp heeft de hendel omhoog, en heeft hiermee een inwendig volume van <M>{V1}.</M> De lucht in de fietspomp heeft dezelfde eigenschappen als de omgevingslucht: een temperatuur van <M>{T1}</M> en een druk van <M>{p1}.</M></Par>
		<Par>Vervolgens wordt de hendel van de fietspomp ingedrukt, tot het ventiel richting de fietsband net opengaat. De drukmeter van de pomp geeft <M>{p2}</M> aan. Het volume van de lucht in de pomp is door deze compressie <M>{V2}</M> geworden. Wat is de temperatuur van de gecomprimeerde lucht in de pomp?</Par>
		<StepInputArea><QuantityInput fieldId="T2" prefix={<M>T=</M>} label="Temperatuur" /></StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bekijk de beginsituatie: de fietspomp met de hendel omhoog. Bereken hiervoor, via de gaswet, de massa van de lucht die in de pomp zit.</Par>
			<StepInputArea>
				<QuantityInput fieldId="m" prefix={<M>m=</M>} label="Massa" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1s, V1s, T1s, Rs, m } }: Content['Solution']) {
		return <Par>We zetten allereerst de gegevens van het beginpunt in standaard eenheden. Hiermee vinden we
			<BMList>
				<BMPart>p_1 = {p1s},</BMPart>
				<BMPart>V_1 = {V1s},</BMPart>
				<BMPart>T_1 = {T1s}.</BMPart>
			</BMList>
			Vervolgens zoeken we de gasconstante van lucht op. Deze is <BM>R_s = {Rs}.</BM> De gaswet zegt dat <M>pV = mR_sT.</M> We passen dit toe op punt 1: de fietspomp met de hendel omhoog. Om <M>m</M> hieruit op te lossen delen we beide kanten van de vergelijking door <M>R_sT.</M> Het resultaat is <BM>m = \frac(p_1V_1)(R_sT_1) = \frac({p1s.value} \cdot {V1s.value})({Rs.value} \cdot {T1s.value}) = {m}.</BM></Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bekijk de eindsituatie: de fietspomp met de hendel ingedrukt. Bereken hiervoor, wederom via de gaswet, de temperatuur van de lucht.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T2" prefix={<M>T=</M>} label="Temperatuur" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1, V1, T1, p2, V2, p2s, V2s, T1s, T2, m, Rs } }: Content['Solution']) {
		return <>
			<Par>Als eerste zetten we de eigenschappen van het eindpunt in standaard eenheden: <BMList>
				<BMPart>p_2 = {p2s},</BMPart>
				<BMPart>V_2 = {V2s}.</BMPart>
			</BMList>
				Vervolgens passen we de gaswet <M>pV = mR_sT</M> toe op punt 2: de fietspomp met de hendel ingedrukt. Om deze wet op te lossen voor de temperatuur <M>T</M> delen we beide kanten van de vergelijking door <M>mR_s.</M> Zo vinden we <BM>T_2 = \frac(p_2V_2)(mR_s) = \frac({p2s.value} \cdot {V2s.value})({m.value} \cdot {Rs.value}) = {T2}.</BM>Je kunt dit eventueel nog omrekenen naar <M>{T2.setUnit('degC').setDecimals(0)}.</M> Dit is een stuk warmer dan de begintemperatuur van <M>{T1}.</M> Zo zien we dat lucht bij compressie best veel kan opwarmen.</Par>
			<SubHead>Short-cut</SubHead>
			<Par>We hadden dit gehele probleem ook in één keer op kunnen lossen door de dubbele gaswet toe te passen, <BM>\frac(p_1V_1)(T_1) = \frac(p_2V_2)(T_2).</BM> Als we deze vergelijking oplossen voor <M>T_2</M> vinden we direct <BM>T_2 = T_1 \cdot \frac(p_2)(p_1) \cdot \frac(V_2)(V_1) = {T1s.value} \cdot \frac{p2.value}{p1.value} \cdot \frac{V2.value}{V1.value} = {T2}.</BM> Merk op dat we hier zelfs de druk in bar kunnen invullen en het volume in liters, omdat de conversiefactoren toch tegen elkaar weggedeeld worden. De temperatuur moet wel zeker in Kelvin en niet in graden Celsius.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
