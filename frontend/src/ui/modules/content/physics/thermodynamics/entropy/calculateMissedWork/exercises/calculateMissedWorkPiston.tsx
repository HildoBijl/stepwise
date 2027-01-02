import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.entropy.calculateMissedWork.exercises.calculateMissedWorkPiston
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { m, TAtm, T1, T2, T2p } }: Content['Problem']) {
	return <>
		<Par>We meten de zuiger van een oude benzinemotor door. Specifiek bekijken we de expansiestap, waarbij de zuiger weer naar beneden gedrukt wordt. Vòòr deze expansie zit er <M>m = {m}</M> lucht in de zuiger met temperatuur <M>T_1 = {T1}.</M> Omdat het een oude motor betreft verloopt de expansie niet isentroop: de temperatuur ná expansie is <M>T_2 = {T2}.</M> De procescoëfficiënt <M>n</M> is onbekend.</Par>
		<Par>Vervolgens doen we grondig onderhoud aan de motor, waardoor de expansie wel weer isentroop verloopt. Vòòr expansie gelden dezelfde eigenschappen (<M>m</M> en <M>T_1</M>) maar ná expansie is de temperatuur, vanwege de afwezigheid van frictie, nu nog maar <M>T_(2') = {T2p}.</M> Het eindvolume is wel hetzelfde.</Par>
		<Par>Bereken hoeveel arbeid er in de eerste situatie (voor het onderhoud) in theorie gemist werd bij elke expansieslag. Doe dit via een entropieberekening. Gebruik hierbij een minimumtemperatuur waarop warmte geloosd kan worden van <M>T_(omg) = {TAtm}.</M></Par>
		<StepInputArea>
			<QuantityInput fieldId="Wm" prefix={<M>W_m=</M>} label="Gemiste arbeid" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>De truc bij deze opgave is om het niet-isentropische proces (van voor de onderhoud) als "twee processen" te zien. Het eerste proces is hierbij de isentropische expansie: van punt <M>1</M> naar het theoretische punt <M>2'.</M> Bereken voor deze isentropische stap de entropieverandering.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dS12p" prefix={<M>\Delta S_(1-2') =</M>} label="Entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { dS12p } }: Content['Solution']) {
		return <>
			<Par>Bij een isentropisch proces is de entropieverandering altijd <M>\Delta S_(1-2') = {dS12p}.</M></Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>De tweede stap is die van punt <M>2'</M> naar punt <M>2.</M> Merk op dat in deze punten het volume gelijk is. Bereken voor deze stap de entropieverandering.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dS2p2" prefix={<M>\Delta S_(2'-2) =</M>} label="Entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, cv, T2, T2p, dS2p2 } }: Content['Solution']) {
		return <>
			<Par>Bij deze stap blijft het volume constant. Het is dus een isochoor proces met <M>c = c_v = {cv}.</M> De entropieverandering is hierbij dus <BM>\Delta S_(2'-2) = m c_v \ln\left(\frac(T_2)(T_(2'))\right) = {m.value} \cdot {cv.value} \cdot \ln\left(\frac{T2.value}{T2p.value}\right) = {dS2p2}.</BM></Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken de totale entropieverandering bij het gehele proces, van punt <M>1</M> naar punt <M>2.</M></Par>
			<StepInputArea>
				<QuantityInput fieldId="dS" prefix={<M>\Delta S_(1-2) =</M>} label="Entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { dS12p, dS2p2, dS } }: Content['Solution']) {
		return <>
			<Par>Voor de totale entropieverandering tellen we de entropieveranderingen van de stappen op. Dit gaat via <BM>\Delta S_(1-2) = \Delta S_(1-2') + \Delta S_(2'-2) = {dS12p.value} {dS2p2.value.texWithSign} = {dS}.</BM></Par>
		</>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Gebruik de entropieverandering om de gemiste arbeid te berekenen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="Wm" prefix={<M>W_m =</M>} label="Gemiste arbeid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { TAtm, dS, Wm } }: Content['Solution']) {
		return <>
			<Par>De koudste temperatuur waarop in dit probleem warmte geloosd kan worden is de omgevingstemperatuur <M>T_(omg) = {TAtm}.</M> Via de standaard formule voor gemiste arbeid vinden we zo <BM>W_m = T_(omg) \Delta S = {TAtm.value} \cdot {dS.value} = {Wm}.</BM></Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4],
})
