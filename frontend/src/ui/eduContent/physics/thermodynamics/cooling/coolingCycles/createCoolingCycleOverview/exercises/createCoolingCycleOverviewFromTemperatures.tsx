import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { M } from '@step-wise/math-display'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.cooling.coolingCycles.createCoolingCycleOverview.exercises.createCoolingCycleOverviewFromTemperatures
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling } }: Content['Problem']) {
	return <>
		<Par>We bekijken een koelmachine die werkt met {refrigerant}. De koelmachine moet een ruimte op een temperatuur houden van <M>{TCold}.</M> De omgevingstemperatuur (waar warmte geloosd wordt) is <M>{TWarm}.</M> In de verdamper is een minimaal temperatuursverschil nodig van <M>{dTCold}</M> en in de condensor is dit benodigde temperatuursverschil <M>{dTWarm}.</M> Tevens vindt er in de koelmachine <M>{dTSuperheating}</M> oververhitting en <M>{dTSubcooling}</M> nakoeling plaats. Bepaal de specifieke enthalpie van het koudemiddel na de verdamper (punt 1), voor de condensor (punt 2), na de condensor (punt 3) en voor de verdamper (punt 4).</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="h1" prefix={<M>h_1 =</M>} label="Specifieke enthalpie in punt 1" />
				<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie in punt 2" />
				<QuantityInput fieldId="h3" prefix={<M>h_3 =</M>} label="Specifieke enthalpie in punt 3" />
				<QuantityInput fieldId="h4" prefix={<M>h_4 =</M>} label="Specifieke enthalpie in punt 4" />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bepaal als eerste de temperatuur van het koudemiddel in de verdamper en de condensor.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="TEvap" prefix={<M>T_v =</M>} label="Temperatuur in de verdamper" />
					<QuantityInput fieldId="TCond" prefix={<M>T_c =</M>} label="Temperatuur in de condensor" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { TCold, TWarm, dTCold, dTWarm, TEvap, TCond } }: Content['Solution']) {
		return <>
			<Par>De verdamper onttrekt warmte uit de te koelen ruimte van <M>{TCold}.</M> De verdamper moet dus kouder zijn om warmte te onttrekken, en wel <M>{dTCold}.</M> Zo vinden we dat de verdamper werkt op <M>T_v = {TEvap}.</M></Par>
			<Par>De condensor loost warmte in de omgeving, die een temperatuur heeft van <M>{TWarm}.</M> De condensor moet dus warmer zijn om warmte te kunnen lozen, en wel <M>{dTWarm}.</M> Zo vinden we dat de condensor werkt op <M>T_c = {TCond}.</M></Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem({ solution: { dTSuperheating } }: Content['Problem']) {
		return <>
			<Par>Begin bij punt 1. Hier wordt het (kokende) koudemiddel vanaf de verdampertemperatuur verwarmd tot <M>{dTSuperheating}</M> na de damplijn. Bepaal de specifieke enthalpie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h1" prefix={<M>h_1 =</M>} label="Specifieke enthalpie in punt 1" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { pEvap, dTSuperheating, TEvap, T1, h1 } }: Content['Solution']) {
		return <>
			<Par>Bij een kooktemperatuur van <M>T_v = {TEvap}</M> is de druk <M>p_v = {pEvap}.</M> Op deze hoogte in het diagram lopen we naar rechts (isobare verwarming) tot we de damplijn bereiken. We moeten nu nog <M>{dTSuperheating}</M> oververhitting toepassen. De temperatuur stijgt dan naar <M>T_1 = {T1}.</M> Bij de betreffende isotherme lijn kunnen we aflezen dat de enthalpie <M>h_1 = {h1}</M> is.</Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Ga door naar punt 2. Hier wordt het koudemiddel isentropisch gecomprimeerd tot de condensordruk. Bepaal de specifieke enthalpie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie in punt 2" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { pCond, TCond, h2, s1 } }: Content['Solution']) {
		return <Par>De condensor werkt op een temperatuur van <M>T_c = {TCond}.</M> De bijbehorende druk valt af te lezen als <M>p_c = {pCond}.</M> Om van punt 1 naar punt 2 te gaan volgen we de isentropische lijnen tot deze condensordruk. Bij punt 1 geldt <M>s_1 = {s1}.</M> Dit is dus ook voor punt 2 het geval. Als we kijken waar de betreffende isentropische lijn <M>{pCond}</M> snijdt zien we dat dit is bij <M>h_2 = {h2}.</M></Par>
	},
}

// Step 4.
const step4 = {
	Problem({ solution: { dTSubcooling } }: Content['Problem']) {
		return <>
			<Par>Ga verder met punt 3. Hier wordt het koudemiddel isobaar gekoeld tot <M>{dTSubcooling}</M> na de vloeistoflijn. Bepaal de specifieke enthalpie.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h3" prefix={<M>h_3 =</M>} label="Specifieke enthalpie in punt 3" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { pCond, dTSubcooling, TCond, T3, h3 } }: Content['Solution']) {
		return <>
			<Par>Op een druk van <M>p_c = {pCond}</M> is de kooktemperatuur <M>T_c = {TCond}.</M> Op deze hoogte in het diagram lopen we naar links (isobare koeling) tot we de vloeistof bereiken. We moeten nu nog <M>{dTSubcooling}</M> nakoeling toepassen. De temperatuur daalt dan naar <M>T_3 = {T3}.</M> Bij de betreffende isotherme (verticale) lijn kunnen we aflezen dat de enthalpie <M>h_3 = {h3}</M> is.</Par>
		</>
	},
}

// Step 5.
const step5 = {
	Problem() {
		return <>
			<Par>Bepaal ten slotte de specifieke enthalpie in punt 4, na expansie tot de verdamperdruk.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h4" prefix={<M>h_4 =</M>} label="Specifieke enthalpie in punt 4" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { h4 } }: Content['Solution']) {
		return <Par>De laatste stap is de smoorklep. Hier wordt het koudemiddel isenthalpisch geëxpandeerd. De enthalpie blijft dus gelijk. Zo vinden we <M>h_4 = h_3 = {h4}.</M> Hiermee is de cyclus rond.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3, step4, step5],
})
