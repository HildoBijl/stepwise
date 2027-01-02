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
const definition = physicsExercises.thermodynamics.closedCycles.calculateHeatAndWork.exercises.calculateHeatAndWorkIsothermal
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { gas, m, T, p1, p2 } }: Content['Problem']) {
	return <>
		<Par>Een hoeveelheid van <M>{m}</M> {Dutch[gas]} wordt gecomprimeerd van <M>{p1}</M> naar <M>{p2}.</M> De temperatuur wordt hierbij op <M>{T}</M> gehouden. Bereken hoeveel warmte <M>Q</M> er in het gas is gestopt en hoeveel arbeid <M>W</M> het gas heeft verricht tijdens dit proces.</Par>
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
		return <Par>De temperatuur wordt op een constante waarde gehouden. Het is dus een isotherm proces.</Par>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { eqMapping } }: Content['Problem']) {
		return <>
			<Par>Zoek de formules op die horen bij een isotherm proces en kies degenen die het handigst zijn om hier te gebruiken.</Par>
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
		return <Par>Er zijn verschillende formules die horen bij een isotherm proces. We weten hier de massa en de temperatuur, waardoor de handigste formules hier dus <M>Q = mR_sT \ln\left(\frac(V_2)(V_1)\right)</M> en <M>W = mR_sT \ln\left(\frac(V_2)(V_1)\right)</M> zijn.</Par>
	},
}

// Step 3.
const step3 = {
	Problem({ solution: { gas } }: Content['Problem']) {
		return <>
			<Par>Zoek voor {Dutch[gas]} de specifieke gasconstante <M>R_s</M> op.</Par>
			<StepInputArea>
				<QuantityInput fieldId="Rs" prefix={<M>R_s =</M>} label="Specifieke gasconstante" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { gas, Rs } }: Content['Solution']) {
		return <Par>Voor {Dutch[gas]} geldt <M>R_s = {Rs}.</M></Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>In de formule staat ook de verhouding <M>V_2/V_1.</M> Bereken deze verhouding. Gebruik hiervoor eventueel de gaswet, wetende dat de temperatuur constant blijft.</Par>
			<StepInputArea>
				<QuantityInput fieldId="ratio" prefix={<M>\frac(V_2)(V_1) =</M>} label="Volumeverhouding" requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1, p2, ratio } }: Content['Solution']) {
		return <Par>De gaswet zegt dat <M>pV = mR_sT.</M> We weten hier dat <M>m</M>, <M>R_s</M> en <M>T</M> allen constant blijven. Dus moet ook <M>pV</M> constant blijven. Er geldt dus <BM>p_1V_1 = p_2V_2.</BM> Hieruit kunnen we de volumeverhouding halen. Deze is het omgekeerde van de drukverhouding. Oftewel, <BM>\frac(V_2)(V_1) = \frac(p_1)(p_2) = \frac{p1.value}{p2.value} = {ratio}.</BM> Dit kunnen we straks in de formule voor <M>Q</M> en <M>W</M> invullen.</Par>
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
					<Substep substep={2}><QuantityInput fieldId="Ts" prefix={<M>T =</M>} label="Temperatuur" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { ms, Ts } }: Content['Solution']) {
		return <Par>Zowel de massa als de temperatuur moeten in standaard eenheden. De massa <M>m = {ms}</M> staat al in standaard eenheden. De temperatuur kunnen we schrijven als <M>T = {Ts}.</M></Par>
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
	Solution({ solution: { Rs, ms, Ts, ratio, Q } }: Content['Solution']) {
		return <Par>We hoeven alleen maar de formules in te vullen. Zo vinden we <BM>Q = W = mR_sT \ln\left(\frac(V_2)(V_1)\right) = {ms.value} \cdot {Rs.value} \cdot {Ts.value} \cdot \ln\left({ratio.value}\right) = {Q}.</BM> Het minteken hier betekent dat er warmte <strong>uit het gas</strong> stroomt, en dat er arbeid <strong>op het gas</strong> wordt verricht. Dit klopt, want we zijn het gas aan het comprimeren, dus dit kost arbeid. Het minteken moet dus zeker wel vermeld worden, want het geeft de richting van deze energiestroom aan.</Par>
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
			2: 'Ja, de temperatuur blijft immers constant.',
			3: 'Nee, dan zou er geen warmte toegevoerd/afgevoerd mogen worden. Maar om de temperatuur gelijk te blijven wordt er hier zeker wel warmte afgevoerd.',
			4: 'Nee, dat is bij een algemeen proces waarbij niets constant blijft.',
		},
		eq: {
			0: 'Nee, dit zijn de formules voor een isobaar proces. Daarnaast weten we het volume helemaal niet.',
			1: 'Nee, dit zijn de formules voor een isobaar proces.',
			2: 'Nee, dit zijn de formules voor een isochoor proces. Daarnaast weten we het volume helemaal niet.',
			3: 'Nee, dit zijn de formules voor een isochoor proces.',
			4: 'Net niet! Dit zijn wel de formules voor een isotherm proces, maar we weten het volume niet, en dus is dit niet handig om te gebruiken.',
			5: 'Ja! We weten de massa en de temperatuur, dus hier komen we een heel eind mee.',
			6: 'Nee, dit zijn de formules voor een isentroop proces. Daarnaast weten we het volume helemaal niet.',
			7: 'Nee, dit zijn de formules voor een isentroop proces.',
			8: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze opgave. Daarnaast weten we het volume helemaal niet.',
			9: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze opgave.',
		},
	} },
})
