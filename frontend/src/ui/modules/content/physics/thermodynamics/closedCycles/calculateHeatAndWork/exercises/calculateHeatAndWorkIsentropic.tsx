import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateHeatAndWork.exercises.calculateHeatAndWorkIsentropic
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1, V1, p2, V2 } }: Content['Problem']) {
	return <>
		<Par>We bekijken een grote gasturbine voor een gehele minuut. In deze minuut stroomt er <M>{V1}</M> lucht in, op <M>{p1}.</M> De uitgaande lucht heeft een volume van <M>{V2}</M>, op <M>{p2}.</M> De turbine is goed geïsoleerd en heeft een verwaarloosbare interne frictie. Bereken hoeveel warmte <M>Q</M> er in het gas is gestopt en hoeveel arbeid <M>W</M> het gas heeft verricht tijdens dit proces.</Par>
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
		return <Par>Er is geen warmteuitwisseling (de turbine is goed geïsoleerd) en er is geen interne warmte-ontwikkeling, bijvoorbeeld vanuit frictie. Dus is dit een isentroop proces.</Par>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { eqMapping } }: Content['Problem']) {
		return <>
			<Par>Zoek de formules op die horen bij een isentroop proces en kies degenen die het handigst zijn om hier te gebruiken.</Par>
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
		return <Par>Er zijn verschillende formules die horen bij een isentroop proces. We weten hier het volume en de druk, waardoor de handigste formules hier dus <M>Q = 0</M> en <M>W = -\frac(1)(k-1)\left(p_2V_2 - p_1V_1\right)</M> zijn.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Zoek voor lucht de <M>k</M>-waarde op.</Par>
			<StepInputArea>
				<QuantityInput fieldId="k" prefix={<M>k =</M>} label={<span><M>k</M></span>} requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { k } }: Content['Solution']) {
		return <Par>Voor lucht geldt <M>k = {k}.</M></Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Zet de gegeven waarden in eenheden waarmee we hier mogen rekenen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}>
						<QuantityInput fieldId="V1s" prefix={<M>V_1 =</M>} label="Volume" />
						<QuantityInput fieldId="V2s" prefix={<M>V_2 =</M>} label="Volume" />
					</Substep>
					<Substep substep={2}>
						<QuantityInput fieldId="p1s" prefix={<M>p_1 =</M>} label="Druk" />
						<QuantityInput fieldId="p2s" prefix={<M>p_2 =</M>} label="Druk" />
					</Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1s, V1s, p2s, V2s } }: Content['Solution']) {
		return <Par>De volumes staan al in standaard eenheden: <M>V_1 = {V1s}</M> en <M>V_2 = {V2s}.</M> De druk moet nog in Pascal gezet worden. Zo vinden we <M>p_1 = {p1s}</M> en <M>p_2 = {p2s}.</M></Par>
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
	Solution({ solution: { k, p1s, p2s, V1s, V2s, Q, W } }: Content['Solution']) {
		return <Par>We hoeven alleen maar de formules in te vullen. Er geldt <M>Q = {Q}</M> omdat dat per definitie zo is bij een isentropisch proces. Verder vinden we <BM>W = -\frac(1)(k-1)\left(p_2V_2 - p_1V_1\right) = -\frac(1)({k}-1)\left({p2s.value} \cdot {V2s.value} - {p1s.value} \cdot {V1s.value}\right) = {W}.</BM> Dit is een erg grote hoeveelheid arbeid. We hebben hier echter ook te maken met een grote gasturbine die een volle minuut draait. Dit kan dus goed kloppen.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5],
	feedback: { fields: {
		process: {
			0: 'Nee, dan zou de druk constant moeten blijven.',
			1: 'Nee, dan zou het volume constant moeten blijven.',
			2: 'Nee, dan zou de temperatuur constant moeten blijven, maar bij expansie koelt lucht over het algemeen af.',
			3: 'Ja! Er is immers geen warmtetoevoer (want er is goede isolatie) en ook geen interne warmte-ontwikkeling.',
			4: 'Nee, dat is bij een algemeen proces waarbij niets constant blijft.',
		},
		eq: {
			0: 'Nee, dit zijn de formules voor een isobaar proces.',
			1: 'Nee, dit zijn de formules voor een isobaar proces. Daarnaast weten we de massa en de temperatuur helemaal niet.',
			2: 'Nee, dit zijn de formules voor een isochoor proces.',
			3: 'Nee, dit zijn de formules voor een isochoor proces. Daarnaast weten we de massa en de temperatuur helemaal niet.',
			4: 'Nee, dit zijn de formules voor een isotherm proces.',
			5: 'Nee, dit zijn de formules voor een isotherm proces. Daarnaast weten we de massa en de temperatuur helemaal niet.',
			6: 'Ja! Dit zijn de formules voor een isentroop proces die we kunnen gebruiken.',
			7: 'Net niet! Dit zijn wel de formules voor een isentroop proces. We weten alleen de massa en de temperatuur niet, waardoor deze formules niet handig zijn.',
			8: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze vraag.',
			9: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze vraag. Daarnaast weten we de massa en de temperatuur helemaal niet.',
		},
	} },
})
