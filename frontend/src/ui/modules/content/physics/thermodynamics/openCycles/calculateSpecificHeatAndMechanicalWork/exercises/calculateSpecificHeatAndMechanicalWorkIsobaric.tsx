import { M, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateSpecificHeatAndMechanicalWork.exercises.calculateSpecificHeatAndMechanicalWorkIsobaric
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { T1o, T2o } }: Content['Problem']) {
	return <>
		<Par>In de verbrandingskamer van een vliegtuigmotor wordt continu lucht verwarmd van <M>{T1o}</M> tot <M>{T2o}.</M> Dit gebeurt bij gelijkblijvende druk. Bereken hoeveel specifieke warmte <M>q</M> er in de lucht wordt gestopt en hoeveel specifieke technische arbeid <M>w_t</M> de lucht verricht tijdens dit proces.</Par>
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
		return <Par>Er is gegeven dat het proces bij gelijkblijvende druk verloopt. De druk is dus constant, wat op een isobaar proces duidt.</Par>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { eqMapping } }: Content['Problem']) {
		return <>
			<Par>Zoek de formules op die horen bij een isobaar proces en kies degenen die het handigst zijn om hier te gebruiken.</Par>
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
		return <Par>Er zijn verschillende formules die horen bij een isobaar proces. We weten echter alleen de temperatuur, en niet de druk of het volume. De formules die we willen gebruiken zijn dus <M>q = c_p\left(T_2-T_1\right)</M> en <M>w_t = 0.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Zoek voor lucht de waarde van <M>c_p</M> op.</Par>
			<StepInputArea>
				<QuantityInput fieldId="cp" prefix={<M>c_p =</M>} label={<span><M>c_p</M></span>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { cp } }: Content['Solution']) {
		return <Par>Voor lucht geldt <M>c_p = {cp}.</M></Par>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Zet de gegeven waarden in eenheden waarmee we hier mogen rekenen.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="T1" prefix={<M>T_1 =</M>} label="Temperatuur" />
					<QuantityInput fieldId="T2" prefix={<M>T_2 =</M>} label="Temperatuur" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, T2 } }: Content['Solution']) {
		return <Par>In de formules staat alleen een temperatuursverschil. Als we een temperatuursverschil berekenen, dan maakt het niet uit of we in graden Celsius of in Kelvin rekenen. We mogen dus <M>T_1 = {T1}</M> en <M>T_2 = {T2}</M> gebruiken.</Par>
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
	Solution({ solution: { cp, T1, T2, q, wt } }: Content['Solution']) {
		const qUnit = q.setUnit('kJ/kg')
		return <Par>We hoeven alleen maar de formules in te vullen. Zo vinden we
			<BMList>
				<BMPart>q = c_p\left(T_2-T_1\right) = {cp.value} \cdot \left({T2.value} - {T1.value}\right) = {q},</BMPart>
				<BMPart>w_t = {wt}.</BMPart>
			</BMList>
			Het is de gewoonte om de specifieke warmte te schrijven als <M>q = {qUnit}</M>, omdat we vaak waarden van enkele honderden <M>{qUnit.unit}</M> hebben. Dat is hier ook het geval, dus qua orde van grootte is dit een logische waarde.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5],
	feedback: { fields: {
		process: {
			0: 'Ja, dit is inderdaad een isobaar proces, want de druk blijft constant.',
			1: 'Nee, dan zou het volume constant moeten blijven.',
			2: 'Nee, dan zou de temperatuur constant moeten blijven.',
			3: 'Nee, dan zou er geen warmte toegevoerd mogen worden.',
			4: 'Nee, dat is bij een algemeen proces waarbij niets constant blijft.',
		},
		eq: {
			0: 'Net niet! Dit zijn wel de formules voor een isobaar proces, maar we weten de druk en het volume niet. Dus zijn deze niet handig om te gebruiken.',
			1: 'Ja! Dit zijn de formules voor een isobaar proces, en ze gebruiken de temperatuur, die in de vraag gegeven is.',
			2: 'Nee, dit zijn de formules voor een isochoor proces. Daarnaast weten we de druk en het volume helemaal niet.',
			3: 'Nee, dit zijn de formules voor een isochoor proces.',
			4: 'Nee, dit zijn de formules voor een isotherm proces. Daarnaast weten we de druk en het volume helemaal niet.',
			5: 'Nee, dit zijn de formules voor een isotherm proces.',
			6: 'Nee, dit zijn de formules voor een isentroop proces. Daarnaast weten we de druk en het volume helemaal niet.',
			7: 'Nee, dit zijn de formules voor een isentroop proces.',
			8: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze opgave. Daarnaast weten we de druk en het volume helemaal niet.',
			9: 'Nee, dit zijn de formules voor een polytroop proces, wat een te algemeen antwoord is voor deze opgave.',
		},
	} },
})
