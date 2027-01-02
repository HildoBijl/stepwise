import { M, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateHeatAndWork.exercises.calculateHeatAndWorkIsochoric
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { gas, V, p1, p2 } }: Content['Problem']) {
	return <>
		<Par>Een solide gesloten gastank gevuld met <M>{V}</M> {Dutch[gas]} wordt sterk verwarmd. Hierdoor stijgt de druk van <M>{p1}</M> tot <M>{p2}.</M> Bereken hoeveel warmte <M>Q</M> er in het gas is gestopt en hoeveel arbeid <M>W</M> het gas heeft verricht tijdens dit proces.</Par>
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
		return <Par>Je mag aannemen dat de gesloten gastank niet opeens van formaat verandert. Dus blijft het volume constant en is dit een isochoor proces.</Par>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { eqMapping } }: Content['Problem']) {
		return <>
			<Par>Zoek de formules op die horen bij een isochoor proces en kies degenen die het handigst zijn om hier te gebruiken.</Par>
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
		return <Par>Er zijn verschillende formules die horen bij een isochoor proces. We weten echter alleen het volume en de druk, en niet de massa of de temperatuur. De formules die we willen gebruiken zijn dus <M>Q = \frac(1)(k-1) V \left(p_2 - p_1\right)</M> en <M>W = 0.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem({ solution: { gas } }: Content['Problem']) {
		return <>
			<Par>Zoek voor {Dutch[gas]} de <M>k</M>-waarde op.</Par>
			<StepInputArea>
				<QuantityInput fieldId="k" prefix={<M>k =</M>} label={<span><M>k</M></span>} requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { gas, k } }: Content['Solution']) {
		return <Par>Voor {Dutch[gas]} geldt <M>k = {k}.</M></Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Zet de gegeven waarden in eenheden waarmee we hier mogen rekenen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="Vs" prefix={<M>V =</M>} label="Volume" /></Substep>
					<Substep substep={2}>
						<QuantityInput fieldId="p1s" prefix={<M>p_1 =</M>} label="Druk" />
						<QuantityInput fieldId="p2s" prefix={<M>p_2 =</M>} label="Druk" />
					</Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { Vs, p1s, p2s } }: Content['Solution']) {
		return <Par>Zowel het volume als de druk moeten in standaard eenheden. Zo vinden we <M>V = {Vs.setUnit('m^3')}</M>, <M>p_1 = {p1s.setUnit('Pa')}</M> en <M>p_2 = {p2s.setUnit('Pa')}.</M></Par>
	},
}

// Step 5.
const step5 = {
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
	Solution({ solution: { k, Vs, p1s, p2s, Q, W } }: Content['Solution']) {
		return <Par>We hoeven alleen maar de formules in te vullen. Zo vinden we
			<BMList>
				<BMPart>Q = \frac(1)(k-1) V \left(p_2 - p_1\right) = \frac(1)({k.value}-1) \cdot {Vs.value} \cdot \left({p2s.value} - {p1s.value}\right) = {Q},</BMPart>
				<BMPart>W = {W}.</BMPart>
			</BMList>
			Dit is een grote hoeveelheid warmte, maar de druktoename is ook significant, dus dit lijkt logisch.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5],
	feedback: { fields: {
		process: {
			0: 'Nee, dan zou de druk constant moeten blijven.',
			1: 'Ja, dit is inderdaad een isochoor proces, want de solide gastank groeit niet opeens.',
			2: 'Nee, dan zou de temperatuur constant moeten blijven.',
			3: 'Nee, dan zou er geen warmte toegevoerd mogen worden.',
			4: 'Nee, dat is bij een algemeen proces waarbij niets constant blijft.',
		},
		eq: {
			0: 'Nee, dit zijn de formules voor een isobaar proces.',
			1: 'Nee, dit zijn de formules voor een isobaar proces. Daarnaast weten we de massa en de temperatuur helemaal niet.',
			2: 'Ja! Dit zijn de formules voor een isochoor proces, en ze gebruiken het volume en de druk, die in de vraag gegeven zijn.',
			3: 'Net niet! Dit zijn wel de formules voor een isochoor proces, maar weten we de massa en de temperatuur helemaal niet. Dus zijn deze niet handig om te gebruiken.',
			4: 'Nee, dit zijn de formules voor een isotherm proces.',
			5: 'Nee, dit zijn de formules voor een isotherm proces. Daarnaast weten we de massa en de temperatuur helemaal niet.',
			6: 'Nee, dit zijn de formules voor een isentroop proces.',
			7: 'Nee, dit zijn de formules voor een isentroop proces. Daarnaast weten we de massa en de temperatuur helemaal niet.',
			8: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze opgave.',
			9: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze opgave. Daarnaast weten we de massa en de temperatuur helemaal niet.',
		},
	} },
})
