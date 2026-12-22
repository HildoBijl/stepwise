import { Unit } from '@step-wise/physics-core'
import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const massFlowTrickWater = exercises.physics.thermodynamics.openCycles.massFlowTrick.exercises.massFlowTrickWater
type Content = MonoExerciseComponentData<typeof massFlowTrickWater>

// Problem.
function Problem({ parameters: { q, Qdot } }: Content['Problem']) {
	return <>
		<Par>Een CV-ketel verwarmt water. De ketel is zo ingesteld dat hij altijd een warmte van <M>{q}</M> aan het water toevoert. Op een gegeven moment is het toegevoerde warmtevermogen <M>{Qdot}.</M> Wat is de massastroom van het water op dat moment?</Par>
		<QuantityInput fieldId="mdot" prefix={<M>\dot(m) =</M>} label="Massastroom water" positive />
	</>
}

// Solution.
function Solution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { qs, Qdots, mdot } = solution
	return <Par>We weten dat <M>q = {qs}</M> de warmte is die <em>per kilogram</em> water wordt toegevoerd. Net zo is <M>\dot(Q) = {Qdots}</M> de warmte die <em>per seconde</em> op de lucht uitgeoefend wordt. Om tussen "per kilogram" en "per seconde" heen en weer te rekenen gebruiken we de massastroom. Oftewel, <BM>\dot(Q) = \dot(m)q.</BM> Dit oplossen voor <M>\dot(m)</M> geeft <BM>\dot(m) = \frac(\dot(Q))(q) = \frac{Qdots.value}{qs.value} = {mdot}.</BM> Eventueel hadden we hier <M>q</M> en <M>\dot(Q)</M> ook allebei in <M>{new Unit('kJ')}</M> kunnen laten staan, omdat dit dan toch tegen elkaar wegvalt.</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(massFlowTrickWater, { Problem, Solution })
