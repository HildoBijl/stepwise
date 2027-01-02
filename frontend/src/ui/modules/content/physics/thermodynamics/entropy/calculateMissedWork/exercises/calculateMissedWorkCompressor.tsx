import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.entropy.calculateMissedWork.exercises.calculateMissedWorkCompressor
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { p1o, T1o, p2o, n } }: Content['Problem']) {
	return <>
		<Par>In de compressor van een gasturbine wordt continu lucht gecomprimeerd van <M>{p1o}</M> tot <M>{p2o}.</M> De temperatuur van de lucht bij de ingang is gelijk aan de omgevingstemperatuur van <M>{T1o}.</M> De compressor werkt niet isentroop: er stroomt een beetje warmte weg naar de omgeving. Ga uit van een procescoëfficiënt van <M>n={n}.</M> Bereken de theoretisch gemiste specifieke arbeid als gevolg van deze niet-isentropische compressie.</Par>
		<StepInputArea>
			<QuantityInput fieldId="wm" prefix={<M>w_m=</M>} label="Gemiste specifieke arbeid" />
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
			<Par>Bereken de specifieke entropieverandering van de lucht binnen de compressor.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dsIn" prefix={<M>\Delta s_(binnen)=</M>} label="Specifieke entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1, p2, T1, T2, dsIn, cp, Rs } }: Content['Solution']) {
		return <>
			<Par>De entropieverandering valt te berekenen vanuit de druk en de temperatuur volgens <BM>\Delta s_(binnen) = c_p \ln\left(\frac(T_2)(T_1)\right) - R_s \ln\left(\frac(p_2)(p_1)\right) = {cp.value} \cdot \ln\left(\frac{T2.value}{T1.value}\right) - {Rs.value} \cdot \ln\left(\frac{p2.value}{p1.value}\right) = {dsIn}.</BM> Dit is negatief, wat logisch is: er stroomt een beetje warmte weg naar buiten.</Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken de specifieke warmte die <em>wegstroomt</em> naar de omgeving.</Par>
			<StepInputArea>
				<QuantityInput fieldId="q" prefix={<M>q=</M>} label="Specifieke warmte" positive={true} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { n, T1, T2, cv, Rs, c, q } }: Content['Solution']) {
		return <>
			<Par>Om de afgevoerde specifieke warmte te berekenen, is de soortelijke warmte <M>c</M> van het proces nodig. Deze is gelijk aan <BM>c = c_v - \frac(R_s)(n-1) = {cv.value} - \frac{Rs.value}({n.value} - 1) = {c}.</BM> Hiermee vinden we de specifieke warmte als <BM>q = c \left(T_2 - T_1\right) = {c.value} \cdot \left({T2.value} - {T1.value}\right) = {q.multiply(-1)}.</BM> Merk op: dit is de warmte <em>toegevoerd</em> tijdens de compressie. De vraag is echter welke warmte <em>wegstroomt</em>, wat het omgekeerde is. Hierdoor is het juiste antwoord <M>q = {q}.</M></Par>
		</>
	},
}

// Step 4.
const step4 = {
	Problem() {
		return <>
			<Par>Bereken de specifieke entropieverandering van de omgeving.</Par>
			<StepInputArea>
				<QuantityInput fieldId="dsOut" prefix={<M>\Delta s_(buiten)=</M>} label="Specifieke entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { q, T1, dsOut } }: Content['Solution']) {
		return <>
			<Par>We kunnen aannemen dat de temperatuur van de omgeving constant is. De entropieverandering volgt nu via <BM>\Delta s_(buiten) = \frac(q)(T) = \frac{q.value}{T1.value} = {dsOut}.</BM> Dit is positief, wat logisch is: de warmte stroomt naar de omgeving toe.</Par>
		</>
	},
}

// Step 5.
const step5 = {
	Problem() {
		return <>
			<Par>Bereken de totale specifieke entropieverandering.</Par>
			<StepInputArea>
				<QuantityInput fieldId="ds" prefix={<M>\Delta s=</M>} label="Specifieke entropieverandering" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { dsIn, dsOut, ds } }: Content['Solution']) {
		return <>
			<Par>De totale entropieverandering is simpelweg de som van de entropieverschillen op verschillende plekken. We vinden zo <BM>\Delta s = \Delta s_(binnen) + \Delta s_(buiten) = {dsIn.value} {dsOut.value.texWithSign} = {ds}.</BM> Dit is positief, wat volgens de tweede hoofdwet altijd het geval moet zijn.</Par>
		</>
	},
}

// Step 6.
const step6 = {
	Problem() {
		return <>
			<Par>Gebruik de totale specifieke entropieverandering om de gemiste specifieke arbeid te berekenen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="wm" prefix={<M>w_m =</M>} label="Gemiste specifieke arbeid" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { T1, ds, wm } }: Content['Solution']) {
		return <>
			<Par>De koudste temperatuur waarop in dit probleem warmte geloosd kan worden is de omgevingstemperatuur <M>T_1 = {T1}.</M> Via de standaard formule voor gemiste arbeid vinden we zo <BM>w_m = T_1 \Delta s = {T1.value} \cdot {ds.value} = {wm}.</BM> Merk op dat we deze formule zowel met hoofdletters (<M>W</M> en <M>S</M>) als met kleine letters (<M>w</M> en <M>s</M>) kunnen gebruiken.</Par>
		</>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5, step6],
})
