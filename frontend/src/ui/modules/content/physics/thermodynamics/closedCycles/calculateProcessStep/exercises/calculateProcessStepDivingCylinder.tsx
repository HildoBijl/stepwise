import { celsiusToKelvinOffset as TConversion, barToPascalFactor as pConversion } from '@step-wise/physics-data'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateProcessStep.exercises.calculateProcessStepDivingCylinder
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = ['Druk', 'Volume', 'Temperatuur']
const rowHeads = ['Op de boot', 'In het water'] as const
const fields = [[
	<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
	<QuantityInput fieldId="V1" label={<M>V_1</M>} fullWidth />,
	<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
], [
	<QuantityInput fieldId="p2" label={<M>p_2</M>} fullWidth />,
	<QuantityInput fieldId="V2" label={<M>V_2</M>} fullWidth />,
	<QuantityInput fieldId="T2" label={<M>T_2</M>} fullWidth />,
]] as const
function Problem({ solution: { m, p1, T1, T2 } }: Content['Problem']) {
	return <>
		<Par>Een duiker pakt op een mooie zomerse dag, met een temperatuur van <M>{T1}</M>, een duikfles van de boot. De duikfles is gevuld met <M>{m}</M> zuurstof. De duiker kijkt op de drukmeter van de fles en leest <M>{p1}</M> af.</Par>
		<Par>Vervolgens springt de duiker in het koude water: de temperatuur is slechts <M>{T2}.</M> Na even wachten is de duikfles net zo koud als het water geworden. Wat is de druk in de duikfles dan? Geef verder alle andere relevante gaseigenschappen. Ga ervan uit dat de duiker nog geen zuurstof gebruikt heeft.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Reken met behulp van de gaswet de situatie op de boot door.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[0]]} fields={[fields[0]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, p1, T1, Rs, p1s, V1, T1s } }: Content['Solution']) {
		return <>
			<Par>We gaan de gaswet gebruiken. Hierbij moeten alle waarden in standaard eenheden staan. Dus schrijven we op,
				<BMList>
					<BMPart>T_1 = {T1.value} + {TConversion.value} = {T1s},</BMPart>
					<BMPart>p_1 = {p1} \cdot {pConversion} = {p1s}.</BMPart>
				</BMList>
				De massa <M>m = {m}</M> staat al in standaard eenheden.</Par>
			<Par>Ook is de specifieke gasconstante van zuurstof nodig. Deze kunnen we opzoeken als <BM>R_s = {Rs}.</BM></Par>
			<Par>De gaswet zegt dat <BM>pV = mR_sT.</BM> Dit toepassen op punt 1 en oplossen voor <M>V_1</M> geeft <BM>V_1 = \frac(mR_sT_1)(p_1) = \frac({m.value} \cdot {Rs.value} \cdot {T1s.value})({p1s.value}) = {V1}.</BM> Dit komt neer op <M>V_1 = {V1.setUnit('l')}</M>, wat een realistische grootte van een duikfles is. Hiermee zijn alle gaseigenschappen van de duikfles op de boot bekend.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { processMapping } }: Content['Problem']) {
		return <>
			<Par>Wat voor soort proces vindt plaats? En wat geldt er dus?</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="process" choices={[
					<span>Een isobaar proces: de druk <M>p</M> blijft constant.</span>,
					<span>Een isochoor proces: het volume <M>V</M> blijft constant.</span>,
					<span>Een isotherm proces: de temperatuur <M>T</M> blijft constant.</span>,
					<span>Een isentroop proces: de procescoëfficiënt <M>n</M> is gelijk aan de <M>k</M>-waarde van het gas.</span>,
				]} mapping={processMapping} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>De duikfles wordt niet groter of kleiner: het interne volume <M>V</M> blijft gelijk. (De krimp van het metaal is zo klein dat het te verwaarlozen valt.) Het is dus een isochoor proces, met <M>V_2 = V_1.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Vind via de gaswet de resterende eigenschappen van de duikfles in het water.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[1]]} fields={[fields[1]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, p1, T2, Rs, T2s, V2, p2 } }: Content['Solution']) {
		return <Par>We weten inmiddels dat <BM>V_2 = V_1 = {V2}.</BM> Ook is de eindtemperatuur <M>T_2</M> bekend. In standaard eenheden is deze <BM>T_2 = {T2.value} + {TConversion.value} = {T2s}.</BM> Alleen <M>p_2</M> is nog onbekend. Deze kunnen we vinden via de gaswet <BM>pV = mR_sT.</BM> Als we deze oplossen voor <M>p_2</M> vinden we <BM>p_2 = \frac(mR_sT_2)(V_2) = \frac({m.value} \cdot {Rs.value} \cdot {T2s.value})({V2.value}) = {p2}.</BM> Deze einddruk <M>p_2 = {p2.setUnit('bar').setDecimals(0)}</M> is iets minder dan de begindruk van <M>p_1 = {p1.setUnit('bar').setDecimals(0)}</M> wat logisch is: de afkoeling laat de druk iets afnemen.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: { fields: {
		process: {
			0: 'Nee, de druk blijft niet constant. Als de zuurstof in de duikfles afkoelt daalt de druk.',
			1: 'Ja! De duikfles wordt immers niet groter of kleiner. Het volume blijft constant.',
			2: 'Nee, de temperatuur blijft niet constant. De duikfles koelt immers af in het koude water.',
			3: 'Nee, dit is geen isentroop proces. Er is immers warmte-uitwisseling: de duikfles verliest een hoop warmte aan het koude water.',
		},
	} },
})
