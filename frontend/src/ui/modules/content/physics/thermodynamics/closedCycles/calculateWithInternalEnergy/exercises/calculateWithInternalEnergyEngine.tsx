import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, SubHead } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateWithInternalEnergy.exercises.calculateWithInternalEnergyEngine
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1, V1, V2, n } }: Content['Problem']) {
	return <>
		<Par>De zuiger van een benzinemotor zit in zijn hoogste stand, waardoor de lucht is samengedrukt tot <M>{V1}.</M> De brandstof is zojuist ontbrand, waardoor de druk is toegenomen tot <M>{p1}.</M> Wij bekijken de expansiestap, waarbij de zuiger terug naar beneden wordt geduwd. Aan het einde van deze stap is het volume <M>{V2}.</M> Dit proces heeft een procescoëfficiënt van <M>n = {n}.</M> Wat is de verandering in de inwendige energie <M>U</M> tijdens deze expansie?</Par>
		<StepInputArea>
			<QuantityInput fieldId="dU" prefix={<M>\Delta U=</M>} label={<span>Verandering in <M>U</M></span>} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken allereerst via Poisson's wet de druk <M>p_2</M> aan het einde van de expansiestap.</Par>
			<StepInputArea>
				<QuantityInput fieldId="p2" prefix={<M>p_2=</M>} label="Druk" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1, V1, p2, V2, n } }: Content['Solution']) {
		return <Par>Er is gegeven dat <M>p_1 = {p1},</M> <M>V_1 = {V1},</M> <M>V_2 = {V2}</M> en <M>n = {n}.</M> We vinden <M>p_2</M> via Poisson's wet,
			<BMList>
				<BMPart>p_1V_1^n = p_2V_2^n,</BMPart>
				<BMPart>p_2 = p_1 \frac(V_1^n)(V_2^n) = p_1 \left(\frac(V_1)(V_2)\right)^n = {p1.value} \cdot \left(\frac{V1.value}{V2.value}\right)^{n} = {p2}.</BMPart>
			</BMList>
			Dit is een stuk lagere druk, wat logisch is, omdat het volume sterk is toegenomen.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken de tijdens het proces toegevoerde warmte <M>Q</M> en door de lucht geleverde arbeid <M>W.</M></Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="Q" prefix={<M>Q =</M>} label={<span><M>Q</M></span>} />
					<QuantityInput fieldId="W" prefix={<M>W =</M>} label={<span><M>W</M></span>} />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { cv, Rs, c, p1s, V1s, p2s, V2s, n, Q, W } }: Content['Solution']) {
		return <>
			<Par>Dit is een algemeen polytroop proces, waardoor het handig is om eerst de soortelijke warmte <M>c</M> horende bij dit proces te berekenen. Deze volgt uit de procescoëfficiënt <M>n={n}</M> als
				<BM>c = c_v - \frac(R_s)(n-1) = {cv.value} - \frac({Rs.value})({n}-1) = {c}.</BM>
				Hiermee kunnen we de toegevoerde warmte berekenen als
				<BM>Q = \frac(c)(R_s)\left(p_2V_2 - p_1V_1\right) = \frac{c.value}{Rs.value} \cdot \left({p2s.value} \cdot {V2s.value} - {p1s.value} \cdot {V1s.value}\right) = {Q}.</BM>
				De geleverde arbeid volgt soortgelijk via
				<BM>W = -\frac(1)(n-1) \left(p_2V_2 - p_1V_1\right) = -\frac(1)({n}-1) \cdot \left({p2s.value} \cdot {V2s.value} - {p1s.value} \cdot {V1s.value}\right) = {W}.</BM>
				Het is ten slotte handig om intuïtief te checken of de tekens kloppen. De arbeid <M>W</M> moet zeker positief zijn, omdat het gas bij deze expansiestap veel arbeid levert. Dit klopt dus. Ook de toegevoerde warmte <M>Q</M> moet positief zijn. Dit laatste is echter wat lastiger in te zien.</Par>
			<Par>Om te begrijpen waarom <M>Q &gt; 0</M> moeten we eerst stilstaan bij het feit dat <M>n = {n}.</M> Dit betekent dat het proces ergens tussen een isentroop en een isotherm proces inzit. Bij een isentroop proces geldt dat <M>Q = 0.</M> Bij een isotherme expansie geldt dat <M>Q = W</M> waardoor <M>Q</M> net als <M>W</M> sterk positief is. Omdat ons proces tussen een isentroop en een isotherm proces in zit geldt dat <M>Q</M> positief moet zijn, maar niet zo groot als <M>W.</M> Dat klopt bij onze getallen inderdaad.</Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken via de eerste hoofdwet de verandering <M>\Delta U</M> in inwendige energie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dU" prefix={<M>\Delta U=</M>} label={<span>Verandering in <M>U</M></span>} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { cv, Rs, p1s, V1s, p2s, V2s, Q, W, dU } }: Content['Solution']) {
		return <>
			<Par>De eerste hoofdwet zegt dat <M>Q = \Delta U + W.</M> Hieruit volgt direct dat <BM>\Delta U = Q - W = {Q.value} - {W.value} = {dU}.</BM>
				Omdat het gas arbeid geleverd heeft is het veel energie kwijtgeraakt, wat betekent dat <M>\Delta U</M> negatief is.</Par>
			<SubHead>Short-cut</SubHead>
			<Par>We hadden dit gehele probleem ook kunnen oplossen zonder eerst <M>Q</M> en <M>W</M> te berekenen. Er geldt namelijk ook dat
				<BM>\Delta U = m c_v \Delta T.</BM>
				Vanwege de gaswet <M>pV = mR_sT</M> geldt hierdoor ook
				<BM>m \Delta T = \frac(\Delta \left(pV\right))(R_s) = \frac(p_2V_2 - p_1V_1)(R_s).</BM>
				Hiermee hebben we een nieuwe formule voor <M>\Delta U</M> afgeleid, zijnde
				<BM>\Delta U = \frac(c_v)(R_s)\left(p_2V_2 - p_1V_1\right).</BM>
				Invullen van getallen geeft ons
				<BM>\Delta U = \frac{cv.value}{Rs.value} \cdot \left({p2s.value} \cdot {V2s.value} - {p1s.value} \cdot {V1s.value}\right) = {dU}.</BM>
				Via handig omschrijven van formules hadden we ons dus wat rekenwerk kunnen besparen.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
