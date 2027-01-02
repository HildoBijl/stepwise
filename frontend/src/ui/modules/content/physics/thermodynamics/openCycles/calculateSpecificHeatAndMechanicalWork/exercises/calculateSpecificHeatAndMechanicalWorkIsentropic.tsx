import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateSpecificHeatAndMechanicalWork.exercises.calculateSpecificHeatAndMechanicalWorkIsentropic
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1o, v1o, p2o, v2o } }: Content['Problem']) {
	return <>
		<Par>We bekijken een grote gasturbine. De instromende lucht heeft een specifiek volume van <M>{v1o}</M> op <M>{p1o}.</M> De uitgaande lucht heeft een specifiek volume van <M>{v2o}</M> op <M>{p2o}.</M> De turbine is goed geïsoleerd en heeft een verwaarloosbare interne frictie. Bereken hoeveel specifieke warmte <M>q</M> er in het gas is gestopt en hoeveel specifieke technische arbeid <M>w_t</M> het gas heeft verricht tijdens dit proces.</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="q" prefix={<M>q =</M>} label="Specifieke warmte" />
				<QuantityInput fieldId="wt" prefix={<M>w_t =</M>} label="Specifieke technische arbeid" />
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
					<span><M>q = \frac(k)(k-1) p \left(v_2 - v_1\right)</M> en <M>w_t = 0</M></span>,
					<span><M>q = c_p\left(T_2-T_1\right)</M> en <M>w_t = 0</M></span>,
					<span><M>q = \frac(1)(k-1) v \left(p_2 - p_1\right)</M> en <M>w_t = -\left(p_2v_2 - p_1v_1\right)</M></span>,
					<span><M>q = c_v\left(T_2 - T_1\right)</M> en <M>w_t = -R_s\left(T_2 - T_1\right)</M></span>,
					<span><M>q = pv \ln\left(\frac(v_2)(v_1)\right)</M> en <M>w_t = pv \ln\left(\frac(v_2)(v_1)\right)</M></span>,
					<span><M>q = R_sT \ln\left(\frac(v_2)(v_1)\right)</M> en <M>w_t = R_sT \ln\left(\frac(v_2)(v_1)\right)</M></span>,
					<span><M>q = 0</M> en <M>w_t = -\frac(k)(k-1)\left(p_2v_2 - p_1v_1\right)</M></span>,
					<span><M>q = 0</M> en <M>w_t = -\frac(kR_s)(k-1)\left(T_2 - T_1\right)</M></span>,
					<span><M>q = \frac(c)(R_s) \left(p_2v_2 - p_1v_1\right)</M> en <M>w_t = -\frac(n)(n-1) \left(p_2v_2 - p_1v_1\right)</M></span>,
					<span><M>q = mc\left(T_2 - T_1\right)</M> en <M>w_t = -\frac(nR_s)(n-1)\left(T_2 - T_1\right)</M></span>,
				]} mapping={eqMapping} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Er zijn verschillende formules die horen bij een isentroop proces. We weten hier het volume en de druk, waardoor de handigste formules hier dus <M>q = 0</M> en <M>w_t = -\frac(k)(k-1)\left(p_2v_2 - p_1v_1\right)</M> zijn.</Par>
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
						<QuantityInput fieldId="v1" prefix={<M>v_1 =</M>} label="Specifiek volume" />
						<QuantityInput fieldId="v2" prefix={<M>v_2 =</M>} label="Specifiek volume" />
					</Substep>
					<Substep substep={2}>
						<QuantityInput fieldId="p1" prefix={<M>p_1 =</M>} label="Druk" />
						<QuantityInput fieldId="p2" prefix={<M>p_2 =</M>} label="Druk" />
					</Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1, v1, p2, v2 } }: Content['Solution']) {
		return <Par>De specifieke volumes staan al in standaard eenheden: <M>v_1 = {v1}</M> en <M>v_2 = {v2}.</M> De druk moet nog in Pascal gezet worden. Zo vinden we <M>p_1 = {p1}</M> en <M>p_2 = {p2}.</M></Par>
	},
}

// Step 5.
const step5 = {
	Problem() {
		return <>
			<Par>Bereken met de gegeven formules en bekende waarden de specifieke warmte <M>q</M> en de specifieke technische arbeid <M>w_t.</M></Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="q" prefix={<M>q =</M>} label="Specifieke warmte" />
					<QuantityInput fieldId="wt" prefix={<M>w_t =</M>} label="Specifieke technische arbeid" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { k, p1, p2, v1, v2, q, wt } }: Content['Solution']) {
		const wtUnit = wt.setUnit('kJ/kg').setDecimals(0)
		return <Par>We hoeven alleen maar de formules in te vullen. Er geldt <M>q = {q}</M> omdat dat per definitie zo is bij een isentropisch proces. Verder vinden we <BM>w_t = -\frac(k)(k-1)\left(p_2v_2 - p_1v_1\right) = -\frac({k})({k}-1)\left({p2.value} \cdot {v2.value} - {p1.value} \cdot {v1.value}\right) = {wt}.</BM> Het is de gewoonte om specifieke technische arbeid te schrijven als <M>w_t = {wtUnit}</M> omdat de grootte vaak enkele honderden <M>{wtUnit.unit}</M> is. Dat is hier ook zo, wat ons vertelt dat het antwoord qua orde van grootte in ieder geval correct is.</Par>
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
			1: 'Nee, dit zijn de formules voor een isobaar proces. Daarnaast weten we de temperatuur helemaal niet.',
			2: 'Nee, dit zijn de formules voor een isochoor proces.',
			3: 'Nee, dit zijn de formules voor een isochoor proces. Daarnaast weten we de temperatuur helemaal niet.',
			4: 'Nee, dit zijn de formules voor een isotherm proces.',
			5: 'Nee, dit zijn de formules voor een isotherm proces. Daarnaast weten we de temperatuur helemaal niet.',
			6: 'Ja! Dit zijn de formules voor een isentroop proces die we kunnen gebruiken.',
			7: 'Net niet! Dit zijn wel de formules voor een isentroop proces. We weten alleen de temperatuur niet, waardoor deze formules niet handig zijn.',
			8: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze vraag.',
			9: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze vraag. Daarnaast weten we de temperatuur helemaal niet.',
		},
	} },
})
