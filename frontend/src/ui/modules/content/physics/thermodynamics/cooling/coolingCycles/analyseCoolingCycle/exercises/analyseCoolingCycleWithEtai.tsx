import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { M, BM, BMList, BMPart } from '@step-wise/math-display'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.cooling.coolingCycles.analyseCoolingCycle.exercises.analyseCoolingCycleWithEtai
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { refrigerant, TCold, TWarm, dTCold, dTWarm, dTSuperheating, dTSubcooling, etai, P } }: Content['Problem']) {
	return <>
		<Par>We bekijken een koelmachine die werkt met {refrigerant}. De koelmachine moet een ruimte op een temperatuur houden van <M>{TCold}.</M> De omgevingstemperatuur (waar warmte geloosd wordt) is <M>{TWarm}.</M> In de verdamper is een minimaal temperatuursverschil nodig van <M>{dTCold}</M> en in de condensor is dit benodigde temperatuursverschil <M>{dTWarm}.</M> Tevens vindt er in de koelmachine <M>{dTSuperheating}</M> oververhitting en <M>{dTSubcooling}</M> nakoeling plaats. De compressor heeft een isentropisch rendement van <M>{etai.setUnit('%')}</M> en gebruikt een vermogen van <M>{P}.</M> Bepaal de koudefactor/warmtefactor en de massastroom koudemiddel die door de koelmachine stroomt.</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} />
				<QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} />
				<QuantityInput fieldId="mdot" prefix={<M>\dot(m) =</M>} label="Massastroom" />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bekijk eerst de ideale cyclus (zonder meenemen van het isentropisch rendement) beschreven door punten <M>1-2'-3-4.</M> Bepaal hiervoor de specifieke enthalpiën.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="h1" prefix={<M>h_1 =</M>} label="Specifieke enthalpie in punt 1" />
					<QuantityInput fieldId="h2p" prefix={<M>h_(2') =</M>} label="Specifieke enthalpie in punt 2'" />
					<QuantityInput fieldId="h3" prefix={<M>h_3 =</M>} label="Specifieke enthalpie in punt 3" />
					<QuantityInput fieldId="h4" prefix={<M>h_4 =</M>} label="Specifieke enthalpie in punt 4" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { TCold, TWarm, dTCold, dTWarm, TEvap, TCond, pEvap, pCond, dTSuperheating, dTSubcooling, T1, T3, h1, h2p, h3, h4, s1 } }: Content['Solution']) {
		return <>
			<Par>We vinden eerst de temperaturen in de verdamper en de condensor als
				<BMList>
					<BMPart>T_v = {TCold.value} - {dTCold.value} = {TEvap},</BMPart>
					<BMPart>T_c = {TWarm.value} + {dTWarm.value} = {TCond}.</BMPart>
				</BMList>
				De bijbehorende verdamperdruk en condensordruk zijn op te zoeken als <M>p_v = {pEvap}</M> en <M>p_c = {pCond}.</M>
			</Par>
			<Par>Vervolgens lopen we alle punten door. Om punt <M>1</M> te vinden gaan we op <M>{pEvap}</M> naar rechts tot we <M>{dTSuperheating}</M> voorbij de damplijn zijn. Bij de temperatuur van <M>{T1}</M> vinden we <M>h_1 = {h1}.</M> Voor punt <M>2'</M> volgen we de isentrope lijnen bij <M>s = {s1}</M> tot de druk van <M>{pCond}.</M> Hier zien we dat <M>h_(2') = {h2p}.</M> Voor punt <M>3</M> gaan we naar links tot <M>{dTSubcooling}</M> voorbij de vloeistoflijn. Dit is bij een temperatuur van <M>{T3}</M> en de specifieke enthalpie is hier <M>h_3 = {h3}.</M> Ten slotte is er punt <M>4</M>. Hiervoor gaan we recht omlaag tot <M>{pEvap}.</M> Uiteraard geldt <M>h_4 = h_3 = {h4}.</M> Hiermee is de ideale cyclus rond.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Gebruik het isentropisch rendement om de werkelijke specifieke enthalpie na de compressor te bepalen.</Par>
			<StepInputArea>
				<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie in punt 2" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { h1, h2p, h2, wt, wtp, etai } }: Content['Solution']) {
		return <>
			<Par>De specifieke technische arbeid in het isentrope geval is <BM>w_(t') = h_(2') - h_1 = {h2p.value} - {h1.value} = {wtp}.</BM> In werkelijkheid is dit getal groter: vanwege frictie moet de compressor meer arbeid verrichten. De werkelijke arbeid volgt dus als <BM>w_t = \frac(w_(t'))(\eta_i) = \frac{wtp.value}{etai.value} = {wt}.</BM> De specifieke enthalpie in punt <M>2</M> volgt als <BM>h_2 = h_1 + w_t = {h1.value} + {wt.value} = {h2}.</BM> Eventueel had dit ook direct gevonden kunnen worden via <BM>h_2 = h_1 + \frac(h_(2') - h_1)(\eta_i) = {h1.value} + \frac({h2p.value} - {h1.value}){etai.value} = {h2}.</BM></Par>
		</>
	},
}

// Step 3.
const step3 = {
	Problem() {
		return <>
			<Par>Bereken met alle bekende gegevens de koudefactor, de warmtefactor en de massastroom aan koudemiddel.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}>
						<QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} />
						<QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} />
					</Substep>
					<Substep substep={2}><QuantityInput fieldId="mdot" prefix={<M>\dot(m) =</M>} label="Massastroom" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { h1, h2, h3, h4, wt, qin, qout, epsilon, COP, mdot, P } }: Content['Solution']) {
		return <Par>De toegevoerde en afgevoerde warmte zijn
			<BMList>
				<BMPart>q_(toe) = h_1 - h_4 = {h1.value} - {h4.value} = {qin},</BMPart>
				<BMPart>q_(af) = h_2 - h_3 = {h2.value} - {h3.value} = {qout}.</BMPart>
			</BMList>
			Ook was al bekend dat <M>w_t = {wt}</M> en <M>P = {P}.</M> Hiermee kunnen we alle benodigde waarden direct berekenen. We vinden
			<BMList>
				<BMPart>\epsilon = \frac(q_(in))(w_t) = \frac{qin.value}{wt.value} = {epsilon},</BMPart>
				<BMPart>\epsilon_w = \frac(q_(out))(w_t) = \frac{qout.value}{wt.value} = {COP},</BMPart>
				<BMPart>\dot(m) = \frac(P)(w_t) = \frac{P.value}{wt.value} = {mdot}.</BMPart>
			</BMList>Hiermee zijn all gevraagde waarden gevonden.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2, step3],
})
