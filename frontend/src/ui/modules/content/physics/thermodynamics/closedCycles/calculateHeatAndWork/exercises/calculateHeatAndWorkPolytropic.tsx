import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateHeatAndWork.exercises.calculateHeatAndWorkPolytropic
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { m, T1, T2, n } }: Content['Problem']) {
	return <>
		<Par>In een fietspomp wordt tijdens één slag <M>{m}</M> lucht gecomprimeerd. De temperatuur van de lucht voor de compressie is <M>{T1}</M>, en na de compressie is dit <M>{T2}.</M> De compressie verloopt niet isentroop: via metingen is de procescoëfficiënt bepaald als <M>n = {n}.</M> Bereken hoeveel warmte <M>Q</M> er in het gas is gestopt en hoeveel arbeid <M>W</M> het gas heeft verricht tijdens dit proces.</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="Q" prefix={<M>Q =</M>} label={<span><M>Q</M></span>} />
				<QuantityInput fieldId="W" prefix={<M>W =</M>} label={<span><M>W</M></span>} />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem({ parameters: { processMapping } }: Content['Problem']) {
		return <>
			<Par>Bepaal het soort proces.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="process" choices={[
					<span>Dit is een isobaar proces.</span>,
					<span>Dit is een isochoor proces.</span>,
					<span>Dit is een isotherm proces.</span>,
					<span>Dit is een isentroop proces.</span>,
					<span>Dit is alleen een polytroop proces: specifieker kunnen we niet zijn.</span>,
				]} mapping={processMapping} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Het is niet een isentroop proces (gegeven) maar ook geen isotherm proces (want de temperatuur neemt toe). Daarnaast is de <M>n</M>-waarde niet gelijk aan <M>0</M> (isochoor) of <M>\infty</M> (isobaar). Het enige wat we kunnen zeggen is dat het een polytroop proces is met een bepaalde procescoëfficiënt <M>n.</M></Par>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { eqMapping } }: Content['Problem']) {
		return <>
			<Par>Zoek de formules op die horen bij een polytroop proces en kies degenen die het handigst zijn om hier te gebruiken.</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="eq" choices={[
					<span><M>Q = \frac(k)(k-1) p \left(V_2 - V_1\right)</M> en <M>W = p\left(V_2 - V_1\right)</M></span>,
					<span><M>Q = mc_p\left(T_2-T_1\right)</M> en <M>W = mR_s\left(T_2-T_1\right)</M></span>,
					<span><M>Q = \frac(1)(k-1) V \left(p_2 - p_1\right)</M> en <M>W = 0</M></span>,
					<span><M>Q = mc_v\left(T_2 - T_1\right)</M> en <M>W = 0</M></span>,
					<span><M>Q = pV \ln\left(\frac(V_2)(V_1)\right)</M> en <M>W = pV \ln\left(\frac(V_2)(V_1)\right)</M></span>,
					<span><M>Q = mR_sT \ln\left(\frac(V_2)(V_1)\right)</M> en <M>W = mR_sT \ln\left(\frac(V_2)(V_1)\right)</M></span>,
					<span><M>Q = 0</M> en <M>W = -\frac(1)(k-1)\left(p_2V_2 - p_1V_1\right)</M></span>,
					<span><M>Q = 0</M> en <M>W = -\frac(mR_s)(k-1)\left(T_2 - T_1\right)</M></span>,
					<span><M>Q = \frac(c)(R_s) \left(p_2V_2 - p_1V_1\right)</M> en <M>W = -\frac(1)(n-1) \left(p_2V_2 - p_1V_1\right)</M></span>,
					<span><M>Q = mc\left(T_2 - T_1\right)</M> en <M>W = -\frac(mR_s)(n-1)\left(T_2 - T_1\right)</M></span>,
				]} mapping={eqMapping} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Er zijn verschillende formules die horen bij een polytroop proces. We weten hier de massa en de temperatuur, waardoor de handigste formules hier dus <M>Q = mc\left(T_2 - T_1\right)</M> en <M>W = -\frac(mR_s)(n-1)\left(T_2 - T_1\right)</M> zijn.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Zoek voor lucht de specifieke gasconstante <M>R_s</M> en de soortelijke warmte bij constant volume <M>c_v</M> op.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="Rs" prefix={<M>R_s =</M>} label="Specifieke gasconstante" /></Substep>
					<Substep substep={2}><QuantityInput fieldId="cv" prefix={<M>c_v =</M>} label="Soortelijke warmte" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, cv } }: Content['Solution']) {
		return <Par>Voor lucht geldt <M>R_s = {Rs}</M> en <M>c_v = {cv}.</M></Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bereken de soortelijke warmte <M>c</M> die hoort bij dit proces.</Par>
			<StepInputArea>
				<QuantityInput fieldId="c" prefix={<M>c =</M>} label="Soortelijke warmte" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { n, Rs, cv, c } }: Content['Solution']) {
		return <Par>Voor elk proces met procescoëfficiënt <M>n</M> kunnen we de soortelijke warmte berekenen via <BM>c = c_v - \frac(R_s)(n-1).</BM> Getallen invullen geeft <BM>c = {cv.value} - \frac({Rs.value})({n.value} - 1) = {c}.</BM> Hiermee kunnen we zo de toegevoerde warmte berekenen.</Par>
	},
}

// Step 5.
const step5 = {
	Problem() {
		return <>
			<Par>Zet de gegeven waarden in eenheden waarmee we hier mogen rekenen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="ms" prefix={<M>m =</M>} label="Massa" /></Substep>
					<Substep substep={2}>
						<QuantityInput fieldId="T1s" prefix={<M>T_1 =</M>} label="Temperatuur" />
						<QuantityInput fieldId="T2s" prefix={<M>T_2 =</M>} label="Temperatuur" />
					</Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { ms, T1s, T2s } }: Content['Solution']) {
		return <Par>De massa moet zeker in standaard eenheden. Dus schrijven we <M>m = {ms}.</M> Bij de temperatuur moeten we alleen een temperatuursverschil in de formule invullen, en dus mogen we de temperatuur in graden Celsius laten staan. Oftewel, <M>T_1 = {T1s}</M> en <M>T_2 = {T2s}.</M> Natuurlijk is het ook prima om in Kelvin te rekenen.</Par>
	},
}

// Step 6.
const step6 = {
	Problem() {
		return <>
			<Par>Bereken met de gegeven formules en bekende waarden de warmte <M>Q</M> en de arbeid <M>W.</M></Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="Q" prefix={<M>Q =</M>} label={<span><M>Q</M></span>} />
					<QuantityInput fieldId="W" prefix={<M>W =</M>} label={<span><M>W</M></span>} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, n, ms, c, T1s, T2s, Q, W } }: Content['Solution']) {
		return <Par>We hoeven alleen maar de formules in te vullen. Zo vinden we
			<BMList>
				<BMPart>Q = mc\left(T_2 - T_1\right) = {ms.value} \cdot {c.value} \cdot \left({T2s.value} - {T1s.value}\right) = {Q},</BMPart>
				<BMPart>W = -\frac(mR_s)(n-1)\left(T_2 - T_1\right) = -\frac({ms.value} \cdot {Rs.value})({n.value} - 1) \cdot \left({T2s.value} - {T1s.value}\right) = {W}.</BMPart>
			</BMList>
			De mintekens hier betekenen dat er warmte <strong>uit het gas</strong> stroomt en dat er arbeid <strong>op het gas</strong> wordt verricht. Dit klopt, want we zijn de lucht aan het comprimeren, dus dit kost arbeid. En omdat de lucht warmer wordt stroomt er warmte uit. De mintekens moeten zeker wel vermeld worden, want ze geven de richtingen van deze energiestromen aan.
		</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5, step6],
	feedback: { fields: {
		process: {
			0: 'Nee, dan zou de druk constant moeten blijven.',
			1: 'Nee, dan zou het volume constant moeten blijven, maar het gas wordt gecomprimeerd.',
			2: 'Nee, dan zou de temperatuur constant moeten blijven.',
			3: 'Nee, dan zou er geen warmte toegevoerd/afgevoerd mogen worden. Maar om de temperatuur gelijk te blijven wordt er hier zeker wel warmte afgevoerd.',
			4: <span>Ja, dit is een algemeen proces waarbij niets constant blijft en we alleen kunnen rekenen met een procescoëfficiënt <M>n.</M></span>,
		},
		eq: {
			0: 'Nee, dit zijn de formules voor een isobaar proces. Daarnaast weten we de druk en het volume helemaal niet.',
			1: 'Nee, dit zijn de formules voor een isobaar proces.',
			2: 'Nee, dit zijn de formules voor een isochoor proces. Daarnaast weten we de druk en het volume helemaal niet.',
			3: 'Nee, dit zijn de formules voor een isochoor proces.',
			4: 'Nee, dit zijn de formules voor een isotherm proces. Daarnaast weten we de druk en het volume helemaal niet.',
			5: 'Nee, dit zijn de formules voor een isotherm proces.',
			6: 'Nee, dit zijn de formules voor een isentroop proces. Daarnaast weten we de druk en het volume helemaal niet.',
			7: 'Nee, dit zijn de formules voor een isentroop proces.',
			8: 'Net niet! Dit zijn wel de formules voor een polytroop proces. We weten de druk en het volume alleen niet, en dus zijn deze formules niet handig om te gebruiken.',
			9: 'Ja! Dit zijn inderdaad de formules voor een polytroop proces, en we weten de massa en de temperatuur, dus dat moet goed komen.',
		},
	} },
})
