import { Unit } from '@step-wise/physics-core'
import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const massFlowTrickCompressor = exercises.physics.thermodynamics.openCycles.massFlowTrick.exercises.massFlowTrickCompressor
type Content = MonoExerciseComponentData<typeof massFlowTrickCompressor>

// Problem.
function Problem({ parameters: { mdot, P } }: Content['Problem']) {
	return <>
		<Par>Een axiale compressor zuigt continu lucht aan om te comprimeren. De compressor comprimeert <M>{mdot}</M> aan lucht en gebruikt hiervoor <M>{P}.</M> Ga ervan uit dat de compressor 100% efficiënt is: alle energie wordt nuttig gebruikt om de lucht te comprimeren. Bereken de specifieke technische arbeid <M>w_t</M> die op de lucht uitgeoefend wordt.</Par>
		<QuantityInput fieldId="wt" prefix={<M>w_t =</M>} label="Specifieke technische arbeid" positive />
	</>
}

// Solution.
function Solution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { mdots, Ps, wt } = solution
	return <Par>We weten dat <M>w_t</M> de arbeid is die <em>per kilogram</em> op de lucht uitgeoefend wordt. Net zo is <M>P</M> de arbeid die <em>per seconde</em> op de lucht uitgeoefend wordt. Om tussen "per kilogram" en "per seconde" heen en weer te rekenen gebruiken we de massastroom. Oftewel, <BM>P = \dot(m)w_t.</BM> Dit oplossen voor <M>w_t</M> geeft <BM>w_t = \frac(P)(\dot(m)) = \frac{Ps.value}{mdots.value} = {wt} = {wt.setUnit('kJ/kg')}.</BM> Eventueel hadden we het vermogen in <M>{new Unit('kW')}</M> mogen laten staan om gelijk een antwoord in <M>{new Unit('kJ/kg')}</M> te krijgen.</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(massFlowTrickCompressor, { Problem, Solution })
