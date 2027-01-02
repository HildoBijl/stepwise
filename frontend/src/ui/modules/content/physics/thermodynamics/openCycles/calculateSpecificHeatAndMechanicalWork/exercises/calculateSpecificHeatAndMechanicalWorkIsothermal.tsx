import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateSpecificHeatAndMechanicalWork.exercises.calculateSpecificHeatAndMechanicalWorkIsothermal
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { gas, To, p1o, p2o } }: Content['Problem']) {
	return <>
		<Par>In een centrifugaalcompressor wordt continu {Dutch[gas]} gecomprimeerd. Dit gebeurt van <M>{p1o}</M> naar <M>{p2o}.</M> De temperatuur wordt hierbij op <M>{To}</M> gehouden. Bereken hoeveel specifieke warmte <M>q</M> er in het gas is gestopt en hoeveel specifieke technische arbeid <M>w_t</M> het gas heeft verricht tijdens dit proces.</Par>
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
		return <Par>Er zijn verschillende formules die horen bij een isotherm proces. We weten hier de temperatuur, waardoor de handigste formules hier dus <M>q = R_sT \ln\left(\frac(v_2)(v_1)\right)</M> en <M>w_t = R_sT \ln\left(\frac(v_2)(v_1)\right)</M> zijn.</Par>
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
			<Par>In de formule staat ook de verhouding <M>v_2/v_1.</M> Bereken deze verhouding. Gebruik hiervoor eventueel de gaswet, wetende dat de temperatuur constant blijft.</Par>
			<StepInputArea>
				<QuantityInput fieldId="ratio" prefix={<M>\frac(v_2)(v_1) =</M>} label="Volumeverhouding" requireUnit={false} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1, p2, ratio } }: Content['Solution']) {
		return <Par>De gaswet zegt dat <M>pv = R_sT.</M> We weten hier dat <M>R_s</M> en <M>T</M> beiden constant blijven. Dus moet ook <M>pv</M> constant blijven. Er geldt dus <BM>p_1v_1 = p_2v_2.</BM> Hieruit kunnen we de volumeverhouding halen. Deze is het omgekeerde van de drukverhouding. Oftewel, <BM>\frac(v_2)(v_1) = \frac(p_1)(p_2) = \frac{p1.value}{p2.value} = {ratio}.</BM> Dit kunnen we straks in de formule voor <M>q</M> en <M>w_t</M> invullen.</Par>
	},
}

// Step 5.
const step5 = {
	Problem() {
		return <>
			<Par>Zet de gegeven temperatuur in eenheden waarmee we hier mogen rekenen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T" prefix={<M>T =</M>} label="Temperatuur" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T } }: Content['Solution']) {
		return <Par>Bij deze formules is het cruciaal dat de temperatuur in standaard eenheden staat. We schrijven dus <M>T = {T.setUnit('K')}</M> op.</Par>
	},
}

// Step 6.
const step6 = {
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
	Solution({ solution: { Rs, T, ratio, q } }: Content['Solution']) {
		return <Par>We hoeven alleen maar de formules in te vullen. Zo vinden we <BM>q = wt = R_sT \ln\left(\frac(v_2)(v_1)\right) = {Rs.value} \cdot {T.value} \cdot \ln\left({ratio.value}\right) = {q}.</BM> Het minteken hier betekent dat er warmte <strong>uit het gas</strong> stroomt, en dat er arbeid <strong>op het gas</strong> wordt verricht. Dit klopt, want we zijn het gas aan het comprimeren, dus dit kost arbeid. Het minteken moet dus zeker wel vermeld worden, want het geeft de richting van deze energiestroom aan.</Par>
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
			5: 'Ja! We weten de temperatuur, dus hier komen we een heel eind mee.',
			6: 'Nee, dit zijn de formules voor een isentroop proces. Daarnaast weten we het volume helemaal niet.',
			7: 'Nee, dit zijn de formules voor een isentroop proces.',
			8: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze opgave. Daarnaast weten we het volume helemaal niet.',
			9: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze opgave.',
		},
	} },
})
