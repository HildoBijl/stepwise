import { M, BM } from '@step-wise/math-display'
import { InputGroup } from '@step-wise/input-components'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

import { checkColdTemperature, checkWarmTemperature } from './feedback'

// Definition.
const findFridgeTemperaturesInternal = exercises.physics.thermodynamics.cooling.properties.findFridgeTemperatures.exercises.findFridgeTemperaturesInternal
type Content = MonoExerciseComponentData<typeof findFridgeTemperaturesInternal>

// Problem.
function Problem({ parameters: { type, TCold, TWarm, dTCold, dTWarm } }: Content['Problem']) {
	return <>
		{type === 'heatPump' ?
			<Par>Een warmtepomp levert warmte aan een huiskamer van <M>{TWarm}.</M> Deze warmte wordt aan de buitenlucht van <M>{TCold}</M> onttrokken. Bij het leveren van warmte aan de huiskamer is voor de warmtewisselaar een temperatuursverschil van <M>{dTWarm}</M> benodigd. Voor het onttrekken van warmte aan de buitenlucht is een temperatuursverschil van <M>{dTCold}</M> nodig. Bereken de temperaturen in de condensor en verdamper van de warmtepomp.</Par> :
			<Par>Een koelkast heeft aan de binnenkant, in de te koelen ruimte, een temperatuur van <M>{TCold}.</M> De koelkast staat in een keuken met een temperatuur van <M>{TWarm}.</M> Bij het onttrekken van warmte uit de te koelen ruimte is voor de warmtewisselaar een temperatuursverschil van <M>{dTCold}</M> benodigd. Voor het lozen van warmte in de keuken is een temperatuursverschil van <M>{dTWarm}</M> nodig. Bereken de temperaturen in de condensor en verdamper van de koelkast.</Par>}
		<InputGroup>
			<QuantityInput fieldId="TCond" prefix={<M>T_c =</M>} label="Temperatuur in de condensor" />
			<QuantityInput fieldId="TEvap" prefix={<M>T_v =</M>} label="Temperatuur in de verdamper" />
		</InputGroup>
	</>
}

// Solution.
function Solution({ parameters: { type, TCold, TWarm, dTCold, dTWarm }, solution }: Content['Solution']) {
	if (!solution) return null
	const { TEvap, TCond } = solution
	if (type === 'heatPump') return <Par>We bekijken eerst het leveren van warmte aan de huiskamer. De huiskamer heeft een temperatuur van <M>{TWarm}.</M> Er wordt warmte geleverd aan de huiskamer, en die warmte komt uit het koudemiddel. Omdat het koudemiddel warmte kwijtraakt, zal het gaan condenseren. We hebben hier dus met de condensor te maken. De temperatuur in deze condensor moet hoger zijn dan de temperatuur in de huiskamer, want alleen dan wordt er warmte overgedragen aan de huiskamer. De temperatuur in de condensor is dus
		<BM>T_c = T_(huis) + \Delta T_c = {TWarm.value} + {dTWarm.value} = {TCond}.</BM>
		Als tweede bekijken we het onttrekken van warmte aan de buitenlucht. De buitenlucht is <M>{TCold}.</M> Hieruit wordt warmte onttrokken en aan het koudemiddel overgedragen. Deze warmte zorgt ervoor dat het koudemiddel verdampt, waardoor hier de verdamper moet zitten. Om deze warmteoverdracht mogelijk te maken moet de temperatuur van de verdamper lager zijn dan de temperatuur buiten. Dus geldt
		<BM>T_v = T_(buiten) - \Delta T_v = {TCold.value} - {dTCold.value} = {TEvap}.</BM>
		De temperaturen in de condensor en de verdamper liggen altijd verder uit elkaar dan de temperaturen van de respectievelijke ruimtes, dus dit klopt.
	</Par>
	return <Par>We bekijken eerst het onttrekken van warmte aan de te koelen ruimte. De binnenkant van de koelkast is <M>{TCold}.</M> Hieruit wordt warmte onttrokken en aan het koudemiddel overgedragen. Deze warmte zorgt ervoor dat het koudemiddel verdampt, waardoor hier de verdamper moet zitten. Om deze warmteoverdracht mogelijk te maken moet de temperatuur van de verdamper lager zijn dan de temperatuur in de koelkast. Dus geldt
		<BM>T_v = T_(koelkast) - \Delta T_v = {TCold.value} - {dTCold.value} = {TEvap}.</BM>
		Als tweede bekijken we het lozen van warmte aan de keuken. De keuken heeft een temperatuur van <M>{TWarm}.</M> Er wordt warmte geleverd aan de keuken, en die warmte komt uit het koudemiddel. Omdat het koudemiddel warmte kwijtraakt, zal het gaan condenseren. We hebben hier dus met de condensor te maken. De temperatuur in deze condensor moet hoger zijn dan de temperatuur in de keuken, want alleen dan wordt er warmte overgedragen aan de keuken. De temperatuur in de condensor is dus
		<BM>T_c = T_(keuken) + \Delta T_c = {TWarm.value} + {dTWarm.value} = {TCond}.</BM>
		De temperaturen in de condensor en de verdamper liggen altijd verder uit elkaar dan de temperaturen van de respectievelijke ruimtes, dus dit klopt.
	</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(findFridgeTemperaturesInternal, {
	Problem, Solution,
	feedback: {
		fields: {
			TEvap: [checkColdTemperature],
			TCond: [checkWarmTemperature],
		}
	},
})
