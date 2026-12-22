import { M } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const determineRefrigerantProcessIsentropic = exercises.physics.thermodynamics.cooling.properties.determineRefrigerantProcess.exercises.determineRefrigerantProcessIsentropic
type Content = MonoExerciseComponentData<typeof determineRefrigerantProcessIsentropic>

// Problem.
function Problem({ parameters: { refrigerant, phase1, T1, x1, p1, p2 } }: Content['Problem']) {
	return <>
		<Par>We voeren een proces uit met het koelmiddel {refrigerant}.
			{phase1 === 'mixture' ?
				<> Bij aanvang is dit koelmiddel een natte damp met temperatuur <M>{T1}</M> en dampfractie <M>{x1!}.</M> </> :
				<> Bij aanvang is de druk <M>{p1!}</M> en de temperatuur <M>{T1}.</M> Het middel is dus {phase1 === 'liquid' ? 'vloeibaar' : 'gasvormig'}. </>}
			Vervolgens brengen we het koelmiddel via een isentroop proces naar <M>{p2}.</M> Vind voor dit proces de specifieke enthalpie aan het begin en aan het einde.
		</Par>
		<InputGroup>
			<QuantityInput fieldId="h1" prefix={<M>h_1 =</M>} label="Specifieke enthalpie" />
			<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie" />
		</InputGroup>
	</>
}

// Solution.
function Solution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { refrigerant, phase1, T1, x1, p1, h1, s1, p2, h2 } = solution
	return <>
		<Par>Deze opgave lossen we op met het log(p)-h diagram van {refrigerant}. We beginnen hierbij uiteraard bij het beginpunt van het proces.
			{phase1 === 'mixture' ?
				<> Omdat het beginpunt een natte damp is kijken we tussen de vloeistoflijn en de damplijn. Bij <M>T_1 = {T1}</M> en <M>x_1 = {x1}</M> vinden we een druk van <M>p_1 = {p1}</M> en een enthalpie van <M>h_1 = {h1}.</M> </> :
				<> We kijken bij een druk van <M>p_1 = {p1}</M> waar we de isotherme lijn met <M>T_1 = {T1}</M> raken. Dit is bij <M>h_1 = {h1}.</M> </>
			}
		</Par>
		<Par>
			Om bij punt twee te komen, moeten we een isentroop proces volgen. We volgens dus de lijnen met constante entropie <M>s.</M> Deze entropie valt overigens af te lezen als <M>s = {s1}</M> maar deze waarde is niet per se nodig. We hoeven alleen de isentropische lijnen te volgen tot <M>p_2 = {p2},</M> waar we kunnen aflezen dat <M>h_2 = {h2}.</M>
		</Par>
	</>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(determineRefrigerantProcessIsentropic, { Problem, Solution })
