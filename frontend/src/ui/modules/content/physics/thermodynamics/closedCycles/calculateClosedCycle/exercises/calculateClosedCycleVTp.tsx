import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Dutch } from 'ui/lang/gases'
import { Par, InputTable } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.closedCycles.calculateClosedCycle.exercises.calculateClosedCycleVTp
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
const colHeads = ['Druk', 'Volume', 'Temperatuur']
const rowHeads = ['Punt 1', 'Punt 2', 'Punt 3'] as const
const fields = [[
	<QuantityInput fieldId="p1" label={<M>p_1</M>} fullWidth />,
	<QuantityInput fieldId="V1" label={<M>V_1</M>} fullWidth />,
	<QuantityInput fieldId="T1" label={<M>T_1</M>} fullWidth />,
], [
	<QuantityInput fieldId="p2" label={<M>p_2</M>} fullWidth />,
	<QuantityInput fieldId="V2" label={<M>V_2</M>} fullWidth />,
	<QuantityInput fieldId="T2" label={<M>T_2</M>} fullWidth />,
], [
	<QuantityInput fieldId="p3" label={<M>p_3</M>} fullWidth />,
	<QuantityInput fieldId="V3" label={<M>V_3</M>} fullWidth />,
	<QuantityInput fieldId="T3" label={<M>T_3</M>} fullWidth />,
]] as const
function Problem({ solution: { medium, mo, p1o, T1o, V3o } }: Content['Problem']) {
	return <>
		<Par>We voeren een kringproces uit met <M>{mo}</M> {Dutch[medium]}. Bij aanvang (punt 1) heeft dit gas een druk van <M>{p1o}</M> en een temperatuur van <M>{T1o}.</M> De eerste stap is een isochore opwarming. Vervolgens wordt het gas isotherm geëxpandeerd tot <M>{V3o}.</M> We koelen het gas ten slotte isobaar af tot we weer bij het beginpunt zijn. Bereken de gaseigenschappen voor elk punt in dit kringproces.</Par>
		<StepInputArea>
			<InputTable {...{ colHeads, rowHeads, fields }} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Omdat de waarden <M>p_1</M>, <M>T_1</M> en <M>V_3</M> gegeven zijn is het het handigst om eerst proces 3-1 te bekijken. Reken dit isobare proces door.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[0], rowHeads[2]]} fields={[fields[0], fields[2]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, Rs, p1, V1, T1, p3, V3, T3 } }: Content['Solution']) {
		return <>
			<Par>In punt 1 hebben we twee van de drie eigenschappen: <M>p_1 = {p1}</M> en <M>T_1 = {T1}.</M> Via de gaswet vinden we <M>V_1</M> als <BM>V_1 = \frac(mR_sT_1)(p_1) = \frac({m.value} \cdot {Rs.value} \cdot {T1.value})({p1.value}) = {V1}.</BM> Zo is punt 1 volledig bekend.</Par>
			<Par>In punt 3 was al gegeven dat <M>V_3 = {V3}.</M> Omdat proces 3-1 isobaar is geldt verder <BM>p_3 = p_1 = {p3}.</BM> Nu we ook hier twee van de drie eigenschappen weten volgt wederom via de gaswet <M>T_3</M> als <BM>T_3 = \frac(p_3V_3)(mR_s) = \frac({p3.value} \cdot {V3.value})({m.value} \cdot {Rs.value}) = {T3}.</BM> En daarmee is ook punt 3 bekend.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Gebruik de kennis dat stap 1-2 isochoor is en dat stap 2-3 isotherm is om punt 2 door te rekenen.</Par>
			<StepInputArea>
				<InputTable colHeads={colHeads} rowHeads={[rowHeads[1]]} fields={[fields[1]]} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { m, Rs, p2, V2, T2 } }: Content['Solution']) {
		return <Par>Proces 1-2 is isochoor waardoor geldt <BM>V_2 = V_1 = {V2}.</BM> Net zo is proces 2-3 isotherm waardoor <BM>T_2 = T_3 = {T2}.</BM> Nu twee van de drie eigenschappen in punt 2 bekend zijn vinden we via de gaswet de laatste. Het resultaat is <BM>p_2 = \frac(mR_sT_2)(V_2) = \frac({m.value} \cdot {Rs.value} \cdot {T2.value})({V2.value}) = {p2}.</BM> Hiermee is het gehele proces doorgerekend.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
