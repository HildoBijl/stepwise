import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

import { checkColdTemperature, checkWarmTemperature } from './feedback'

// Definition.
const findFridgeTemperaturesExternal = exercises.physics.thermodynamics.cooling.properties.findFridgeTemperatures.exercises.findFridgeTemperaturesExternal
type Content = MonoExerciseComponentData<typeof findFridgeTemperaturesExternal>

// Problem.
function Problem({ parameters: { type, TCond, TEvap, dTCold, dTWarm } }: Content['Problem']) {
	return <>
		<Par>{type === 'heatPump' ? `Een warmtepomp onttrekt warmte uit de buitenlucht en levert deze aan de huiskamer. De warmtepomp` : `Een koelkast onttrekt warmte uit de te koelen ruimte en levert deze af aan de keuken waar hij in staat. De koelkast`} heeft een condensortemperatuur van <M>{TCond}</M> en een verdampertemperatuur van <M>{TEvap}.</M> De warmtewisselaar van de condensor heeft minimaal een temperatuursverschil nodig van <M>{dTWarm}.</M> Bij de verdamper is dit minimaal benodigde temperatuursverschil <M>{dTCold}.</M> {type === 'heatPump' ? `Bereken de temperatuur buiten en binnen waarbij de warmtepomp nog net goed werkt.` : `Bereken de temperatuur in de koelkast en in de keuken waarbij de koelkast nog net goed werkt.`}</Par>
		<InputGroup>
			<QuantityInput fieldId="TCold" prefix={<M>{type === 'heatPump' ? `T_(buiten)` : `T_(koelkast)`}=</M>} label={type === 'heatPump' ? 'Temperatuur buiten' : 'Temperatuur in de koelkast'} />
			<QuantityInput fieldId="TWarm" prefix={<M>{type === 'heatPump' ? `T_(binnen)` : `T_(keuken)`}=</M>} label={type === 'heatPump' ? 'Temperatuur binnen' : 'Temperatuur in de keuken'} />
		</InputGroup>
	</>
}

// Solution.
function Solution({ parameters: { type, dTCold, dTWarm, TEvap, TCond }, solution }: Content['Solution']) {
	if (!solution) return null
	const { TCold, TWarm } = solution
	return <Par>We bekijken eerst de condensor. Deze zit op <M>{TCond}.</M> In de condensor gaat er warmte uit het koudemiddel (daarom condenseert het) en deze warmte wordt dus geleverd aan de {type === 'heatPump' ? 'huiskamer' : 'keuken'}. Om deze warmte te kunnen leveren moet deze ruimte dus kouder zijn dan de condensor. Zo vinden we
		<BM>{type === 'heatPump' ? `T_(binnen)` : `T_(keuken)`} = T_c - \Delta T_c = {TCond.value} - {dTWarm.value} = {TWarm}.</BM>
		Vervolgens bekijken we de verdamper. Deze zit op <M>{TEvap}.</M> In de verdamper gaat er warmte in het koudemiddel (daarom verdampt het) en deze warmte wordt dus onttrokken aan de {type === 'heatPump' ? 'buitenlucht' : 'te koelen ruimte'}. Om hier warmte aan te kunnen onttrekken moet de temperatuur in de verdamper kouder zijn. Zo vinden we
		<BM>{type === 'heatPump' ? `T_(buiten)` : `T_(koelkast)`} = T_v + \Delta T_v = {TEvap.value} + {dTCold.value} = {TCold}.</BM>
		De temperaturen in de condensor en de verdamper liggen altijd verder uit elkaar dan de temperaturen van de respectievelijke ruimtes, dus dit klopt.
	</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(findFridgeTemperaturesExternal, {
	Problem, Solution,
	feedback: { fields: {
		TCold: [checkColdTemperature],
		TWarm: [checkWarmTemperature],
	} },
})
