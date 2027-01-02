import { M, BM } from '@step-wise/math-display'
import { MultipleChoiceInput } from '@step-wise/fundamental-inputs'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.openCycles.calculateOpenProcessStep.exercises.calculateOpenProcessStepGasTurbine
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = ['Druk', 'Specifiek volume', 'Temperatuur']
const rowHeads = ['Voor de verwarming', 'Na de verwarming'] as const
const fields = [[
	<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
	<QuantityInput fieldId="v1" label={<M>v_1</M>} fullWidth />,
	<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
], [
	<QuantityInput fieldId="p2" label={<M>p_2</M>} fullWidth />,
	<QuantityInput fieldId="v2" label={<M>v_2</M>} fullWidth />,
	<QuantityInput fieldId="T2" label={<M>T_2</M>} fullWidth />,
]] as const
function Problem({ solution: { p1o, T1o, T2o } }: Content['Problem']) {
	return <>
		<Par>In de verbrandingskamer van een gasturbine komt continu lucht binnen van <M>{p1o}</M> en <M>{T1o}.</M> Deze lucht wordt hier isobaar verwarmd tot <M>{T2o}.</M> Bereken alle relevante eigenschappen van de lucht in deze verbrandingskamer, zowel vooraf als achteraf.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Reken met behulp van de gaswet de toestand van de lucht voor de verbrandingskamer door.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[0]]} fields={[fields[0]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, p1, v1, T1 } }: Content['Solution']) {
		return <Par>De gaswet voor open systemen zegt <BM>p_1v_1 = R_sT_1.</BM> De enige onbekende is <M>v_1.</M> Deze vinden we via <BM>v_1 = \frac(R_sT_1)(p_1) = \frac({Rs.value} \cdot {T1.value})({p1.value}) = {v1}.</BM> Hiermee is het eerste punt doorgerekend.</Par>
	},
}

// Step 2.
const step2 = {
	Problem({ parameters: { processMapping } }: Content['Problem']) {
		return <>
			<Par>Wat geldt bij het proces dat in de verbrandingskamer plaatsvindt?</Par>
			<StepInputArea>
				<MultipleChoiceInput fieldId="process" choices={[
					<span>De druk <M>p</M> blijft constant.</span>,
					<span>Het specifieke volume <M>v</M> blijft constant.</span>,
					<span>De temperatuur <M>T</M> blijft constant.</span>,
					<span>De procescoëfficiënt <M>n</M> is gelijk aan de <M>k</M>-waarde van het gas.</span>,
				]} mapping={processMapping} />
			</StepInputArea>
		</>
	},
	Solution() {
		return <Par>Gegeven is dat het proces isobaar is. Dit betekent dat de druk constant blijft.</Par>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Vind via de gaswet de resterende eigenschappen van de lucht na de verbrandingskamer.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[1]]} fields={[fields[1]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { Rs, p2, v2, T2 } }: Content['Solution']) {
		return <Par>Omdat we met een isobaar proces te maken hebben geldt <M>p_2 = p_1 = {p2}.</M> De enige resterende onbekende waarde is <M>v_2.</M> Deze vinden we via de gaswet, toegepast op punt 2. Oftewel, <BM>p_2 v_2 = R_s T_2.</BM> Dit oplossen voor <M>v_2</M> geeft <BM>v_2 = \frac(R_s T_2)(p_2) = \frac({Rs.value} \cdot {T2.value})({p2.value}) = {v2}.</BM> Dit is een stuk hoger dan voorheen, maar dat is logisch: bij verwarming expandeert lucht over het algemeen.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
	feedback: { fields: {
		process: {
			0: 'Ja! Het is immers een isobaar proces.',
			1: 'Nee, de lucht wordt verwarmd waardoor het uitzet. Het specifieke volume neemt dus af.',
			2: 'Nee, de lucht wordt verwarmd! Er is gegeven dat de temperatuur na verbranding een stuk hoger is.',
			3: 'Nee, dat zou bij een isentroop proces zijn: een proces zonder warmte-uitwisseling. Maar hier is er zeker wel warmte-uitwisseling.',
		},
	} },
})
