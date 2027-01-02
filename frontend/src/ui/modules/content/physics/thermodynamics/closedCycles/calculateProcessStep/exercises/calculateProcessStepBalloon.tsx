import { celsiusToKelvinOffset as TConversion, kilogramsToGramsFactor as mConversion, cubicMetersToLitersFactor as VConversion } from '@step-wise/physics-data'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateProcessStep.exercises.calculateProcessStepBalloon
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = ['Druk', 'Volume', 'Temperatuur']
const rowHeads = ['Voor het verwarmen', 'Na het verwarmen'] as const
const fields = [[
	<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
	<QuantityInput fieldId="V1" label={<M>V_1</M>} fullWidth />,
	<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
], [
	<QuantityInput fieldId="p2" label={<M>p_2</M>} fullWidth />,
	<QuantityInput fieldId="V2" label={<M>V_2</M>} fullWidth />,
	<QuantityInput fieldId="T2" label={<M>T_2</M>} fullWidth />,
]] as const
function Problem({ solution: { m, V1, T1, T2 } }: Content['Problem']) {
	return <>
		<Par>We blazen een ballon op tot een volume van <M>{V1}.</M> Hierbij gebruiken we <M>{m}</M> lucht. De lucht heeft de temperatuur van de omgeving: <M>{T1}.</M></Par>
		<Par>Vervolgens verwarmen we de ballon door hem in kokend water te leggen. Hierdoor stijgt de temperatuur van de lucht in de ballon naar <M>{T2}.</M> Ga ervan uit dat de elasticiteit van de ballon bij benadering constant blijft. Tot welk volume is de ballon uitgezet? Geef verder alle andere relevante gaseigenschappen.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Reken met behulp van de gaswet de situatie van de ballon vòòr verwarming door.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[0]]} fields={[fields[0]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, V1, T1, Rs, p1, ms, V1s, T1s } }: Content['Solution']) {
		return <>
			<Par>We gaan de gaswet gebruiken. Hierbij moeten alle waarden in standaard eenheden staan. Dus schrijven we op,
				<BMList>
					<BMPart>V_1 = \frac{V1}{VConversion} = {V1s},</BMPart>
					<BMPart>T_1 = {T1.value} + {TConversion.value} = {T1s},</BMPart>
					<BMPart>m = \frac{m}{mConversion} = {ms}.</BMPart>
				</BMList>
			</Par>
			<Par>Ook is de specifieke gasconstante van lucht nodig. Deze kunnen we opzoeken als <BM>R_s = {Rs}.</BM></Par>
			<Par>De gaswet zegt dat <BM>pV = mR_sT.</BM> Dit toepassen op punt 1 en oplossen voor <M>p_1</M> geeft <BM>p_1 = \frac(mR_sT_1)(V_1) = \frac({ms.value} \cdot {Rs.value} \cdot {T1s.value})({V1s.value}) = {p1}.</BM> Onafgerond was dit antwoord <M>p_1 = {p1.setUnit('bar').setDecimals(2)}</M>, wat net iets hoger is dan de atmosferische druk. Dit is logisch: een ballon trekt wel een klein beetje extra op de lucht die erin zit, waardoor de druk ietsje hoger is dan atmosferische druk, maar een ballon is relatief flexibel, dus deze overdruk is minimaal.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { processMapping } }: Content['Problem']) {
		return <>
			<Par>Wat voor soort proces vindt hier bij benadering plaats? En wat geldt er dus?</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="process" choices={[
					<span>Een isobaar proces: de druk <M>p</M> blijft ongeveer constant.</span>,
					<span>Een isochoor proces: het volume <M>V</M> blijft ongeveer constant.</span>,
					<span>Een isotherm proces: de temperatuur <M>T</M> blijft ongeveer constant.</span>,
					<span>Een isentroop proces: de procescoëfficiënt <M>n</M> is gelijk aan de <M>k</M>-waarde van het gas.</span>,
				]} mapping={processMapping} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { p1 } }: Content['Solution']) {
		return <Par>Op het moment is de druk in de ballon <M>{p1.setUnit('bar').setDecimals(2)}.</M> Dit is gelijk aan de atmosferische druk plus nog een klein beetje extra druk die, vanwege de elasticiteit van de ballon, toegevoegd wordt. De ballon "trekt aan" waardoor de lucht nog net ietsje meer samengedrukt wordt. Omdat de elasticiteit van de ballon bij benadering constant blijft, zal deze "extra druk" ook hetzelfde blijven. Kortom: de druk blijft gelijk. Het is (bij benadering) een isobaar proces, waardoor <M>p_2 = p_1.</M></Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Vind via de gaswet de resterende eigenschappen van de ballon na verwarming.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[1]]} fields={[fields[1]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { V1, T2, Rs, ms, T2s, V2, p2 } }: Content['Solution']) {
		return <Par>We weten inmiddels dat <BM>p_2 = p_1 = {p2}.</BM> Ook is de eindtemperatuur <M>T_2</M> bekend. In standaard eenheden is deze <BM>T_2 = {T2.value} + {TConversion.value} = {T2s}.</BM> Alleen <M>V_2</M> is nog onbekend. Deze kunnen we vinden via de gaswet <BM>pV = mR_sT.</BM> Als we deze oplossen voor <M>V_2</M> vinden we <BM>V_2 = \frac(mR_sT_2)(p_2) = \frac({ms.value} \cdot {Rs.value} \cdot {T2s.value})({p2.value}) = {V2}.</BM> Dit komt neer op <M>{V2.setUnit('l')}</M> wat een beetje groter is dan het beginvolume van <M>{V1}.</M> Dit klinkt logisch: de ballon zet immers uit.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: { fields: {
		process: {
			0: 'Ja! Omdat de elasticiteit van de ballon ongeveer constant blijft, zal de druk net iets hoger blijven van de atmosferische druk.',
			1: 'Nee, de ballon zet uit door het verwarmen. Het volume neemt dus toe.',
			2: 'Nee, de temperatuur stijgt juist door het verwarmen.',
			3: 'Nee, dit is geen isentroop proces. Er wordt immers warmte aan de ballon toegevoegd.',
		},
	} },
})
