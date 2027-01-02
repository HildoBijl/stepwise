import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, SubHead } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.entropy.calculateEntropyChange.exercises.calculateEntropyChangeWithProperties
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1o, T1o, p2o, n } }: Content['Problem']) {
	return <>
		<Par>In de compressor van een gasturbine wordt continu lucht gecomprimeerd van <M>{p1o}</M> tot <M>{p2o}.</M> De temperatuur van de lucht bij de ingang is <M>{T1o}.</M> De compressor werkt niet isentroop: ga uit van een procescoëfficiënt van <M>n={n}.</M> Bereken de specifieke entropieverandering die de lucht in de compressor ondergaat.</Par>
		<StepInputArea>
			<QuantityInput fieldId="ds" prefix={<M>\Delta s=</M>} label="Specifieke entropieverandering" />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bereken via Poisson's wet de temperatuur van de lucht bij de uitgang van de compressor.</Par>
			<StepInputArea>
				<QuantityInput fieldId="T2" prefix={<M>T_2=</M>} label="Uitgangstemperatuur" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { n, p1, p2, T1, T2 } }: Content['Solution']) {
		return <Par>Poisson's wet zegt dat <BM>\frac(T_1^n)(p_1^(n-1)) = \frac(T_2^n)(p_2^(n-1)).</BM> Hierbij moet <M>T_1 = {T1}</M> uiteraard in Kelvin staan. Het bovenstaande oplossen voor <M>T_2</M> gaat via
			<BMList>
				<BMPart>T_2^n = T_1^n \frac(p_2^(n-1))(p_1^(n-1)) = T_1^n \left(\frac(p_2)(p_1)\right)^(n-1),</BMPart>
				<BMPart>T_2 = \left(T_1^n \left(\frac(p_2)(p_1)\right)^(n-1)\right)^(\frac(1)(n)) = T_1 \left(\frac(p_2)(p_1)\right)^(\frac(n-1)(n)) = {T1.value} \left(\frac{p2.value}{p1.value}\right)^(\frac({n}-1)({n})) = {T2}.</BMPart>
			</BMList>
			Merk op dat we de druk in <M>{p1.unit}</M> mogen laten staan, omdat we met een drukverhouding rekenen.</Par>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Zoek voor lucht de specifieke gasconstante en de soortelijke warmte bij constante druk op.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}><QuantityInput fieldId="Rs" prefix={<M>R_s=</M>} label="Specifieke gasconstante" /></Substep>
					<Substep substep={2}><QuantityInput fieldId="cp" prefix={<M>c_p=</M>} label="Soortelijke warmte (isobaar)" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, cp } }: Content['Solution']) {
		return <>
			<Par>Voor lucht geldt <M>R_s = {Rs}</M> en <M>c_p = {cp}.</M></Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Vind via de druk en de temperatuur de specifieke entropieverandering.</Par>
			<StepInputArea>
				<QuantityInput fieldId="ds" prefix={<M>\Delta s =</M>} label="Specifieke entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { n, p1, p2, T1, T2, ds, cv, cp, Rs, c } }: Content['Solution']) {
		return <>
			<Par>De entropieverandering valt te berekenen vanuit de druk en de temperatuur volgens <BM>\Delta s = c_p \ln\left(\frac(T_2)(T_1)\right) - R_s \ln\left(\frac(p_2)(p_1)\right) = {cp.value} \cdot \ln\left(\frac{T2.value}{T1.value}\right) - {Rs.value} \cdot \ln\left(\frac{p2.value}{p1.value}\right) = {ds}.</BM> Dit is negatief, wat logisch is. De procescoëfficiënt zit tussen <M>n=k</M> (isentroop, geen warmte-uitwisseling) en <M>n=1</M> (isotherm: veel warmte lozen om de temperatuur niet te laten stijgen) in. Er wordt dus een beetje warmte geloosd, wat zorgt voor een beperkte entropieafname.</Par>
			<SubHead>Alternatieve oplossing</SubHead>
			<Par>Er is ook een andere manier om dit vraagstuk op te lossen. We konden ook de soortelijke warmte van dit proces berekenen via <BM>c = c_v - \frac(R_s)(n-1) = {cv.value} - \frac{Rs.value}({n.value} - 1) = {c}.</BM> Vervolgens volgt de entropieverandering via <BM>\Delta s = c \ln\left(\frac(T_2)(T_1)\right) = {c.value} \cdot \ln\left(\frac{T2.value}{T1.value}\right) = {ds}.</BM></Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
