import { InputGroup } from '@step-wise/input-components'
import { type StepExerciseComponentData, StepInputArea, Substep } from '@step-wise/input-exercise-components'
import { M, BMList, BMPart } from '@step-wise/math-display'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'
import { QuantityInput } from '@step-wise/physics-inputs'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.thermodynamics.cooling.coolingCycles.analyseCoolingCycle.exercises.analyseCoolingCycleWithT2
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { refrigerant, pEvap, pCond, dTSuperheating, dTSubcooling, T2, mdot } }: Content['Problem']) {
	return <>
		<Par>We bekijken een koelmachine die werkt met {refrigerant}. In de verdamper is de druk <M>{pEvap}</M> en in de condensor is deze <M>{pCond}.</M> De koelmachine past <M>{dTSuperheating}</M> oververhitting en <M>{dTSubcooling}</M> nakoeling toe. Verder is bekend dat de massastroom koudemiddel <M>{mdot}</M> is en dat de temperatuur ervan na de compressor <M>{T2}</M> is. Bepaal de koudefactor/warmtefactor van de koelmachine, en het isentropisch rendement en elektrisch vermogen van de compressor.</Par>
		<StepInputArea>
			<InputGroup>
				<QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} />
				<QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} />
				<QuantityInput fieldId="etai" prefix={<M>\eta_i =</M>} label="Isentropisch rendement" requireUnit={false} />
				<QuantityInput fieldId="P" prefix={<M>P =</M>} label="Compressorvermogen" />
			</InputGroup>
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem() {
		return <>
			<Par>Bekijk eerst de ideale cyclus (zonder meenemen van het isentropisch rendement) beschreven door punten <M>1-2'-3-4.</M> Bepaal hiervoor de specifieke enthalpiën. Neem ook gelijk het werkelijke punt <M>2</M> mee.</Par>
			<StepInputArea>
				<InputGroup>
					<QuantityInput fieldId="h1" prefix={<M>h_1 =</M>} label="Specifieke enthalpie in punt 1" />
					<QuantityInput fieldId="h2p" prefix={<M>h_(2') =</M>} label="Specifieke enthalpie in punt 2'" />
					<QuantityInput fieldId="h2" prefix={<M>h_2 =</M>} label="Specifieke enthalpie in punt 2" />
					<QuantityInput fieldId="h3" prefix={<M>h_3 =</M>} label="Specifieke enthalpie in punt 3" />
					<QuantityInput fieldId="h4" prefix={<M>h_4 =</M>} label="Specifieke enthalpie in punt 4" />
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { TEvap, TCond, pEvap, pCond, dTSuperheating, dTSubcooling, T1, T2, T3, h1, h2p, h2, h3, h4, s1 } }: Content['Solution']) {
		return <>
			<Par>De verdamperdruk en condensordruk zijn gegeven als <M>p_v = {pEvap}</M> en <M>p_c = {pCond}.</M> De bijbehorende kooktemperaturen zijn <M>T_v = {TEvap}</M> en <M>T_c = {TCond}.</M> Hiermee kunnen we langs alle punten lopen.</Par>
			<Par>Om punt <M>1</M> te vinden gaan we op <M>{pEvap}</M> naar rechts tot we <M>{dTSuperheating}</M> voorbij de damplijn zijn. Bij de temperatuur van <M>{T1}</M> vinden we <M>h_1 = {h1}.</M> Voor punt <M>2'</M> volgen we de isentrope lijnen bij <M>s = {s1}</M> tot de druk van <M>{pCond}.</M> Hier zien we dat <M>h_(2') = {h2p}.</M> Punt 2 ligt op dezelfde hoogte (dezelfde druk) maar dan bij <M>T_2 = {T2}.</M> De enthalpie hiervan is <M>h_2 = {h2}.</M> Voor punt <M>3</M> gaan we naar links tot <M>{dTSubcooling}</M> voorbij de vloeistoflijn. Dit is bij een temperatuur van <M>{T3}</M> en de specifieke enthalpie is hier <M>h_3 = {h3}.</M> Ten slotte is er punt <M>4</M>. Hiervoor gaan we recht omlaag tot <M>{pEvap}.</M> Uiteraard geldt <M>h_4 = h_3 = {h4}.</M> Hiermee is de cyclus rond.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem() {
		return <>
			<Par>Bereken met alle bekende gegevens de koudefactor, de warmtefactor, het isentropisch rendement van de compressor en het compressorvermogen.</Par>
			<StepInputArea>
				<InputGroup>
					<Substep substep={1}>
						<QuantityInput fieldId="epsilon" prefix={<M>\varepsilon =</M>} label="Koudefactor" requireUnit={false} />
						<QuantityInput fieldId="COP" prefix={<M>\varepsilon_w =</M>} label="Warmtefactor" requireUnit={false} />
					</Substep>
					<Substep substep={2}><QuantityInput fieldId="etai" prefix={<M>\eta_i =</M>} label="Isentropisch rendement" requireUnit={false} /></Substep>
					<Substep substep={3}><QuantityInput fieldId="P" prefix={<M>P =</M>} label="Compressorvermogen" /></Substep>
				</InputGroup>
			</StepInputArea>
		</>
	},
	Solution({ solution: { h1, h2p, h2, h3, h4, wt, wtp, qin, qout, epsilon, COP, etai, mdot, P } }: Content['Solution']) {
		return <Par>
			Als eerste schrijven we alle warmtestormen op. De toegevoerde en afgevoerde warmte zijn
			<BMList>
				<BMPart>q_(toe) = h_1 - h_4 = {h1.value} - {h4.value} = {qin},</BMPart>
				<BMPart>q_(af) = h_2 - h_3 = {h2.value} - {h3.value} = {qout}.</BMPart>
			</BMList>
			De technische arbeid in de compressor is, in zowel het ideale (isentropische) geval als het werkelijke geval, gelijk aan
			<BMList>
				<BMPart>w_(t') = h_(2') - h_1 = {h2p.value} - {h1.value} = {wtp},</BMPart>
				<BMPart>w_t = h_2 - h_1 = {h2.value} - {h1.value} = {wt}.</BMPart>
			</BMList>
			Met deze waarden kunnen we alles berekenen. Als eerste zijn de koudefactor en warmtefactor gegeven door
			<BMList>
				<BMPart>\epsilon = \frac(q_(in))(w_t) = \frac{qin.value}{wt.value} = {epsilon},</BMPart>
				<BMPart>\epsilon_w = \frac(q_(out))(w_t) = \frac{qout.value}{wt.value} = {COP}.</BMPart>
			</BMList>
			Hiernaast zijn het isentropisch rendement en het vermogen van de compressor gelijk aan
			<BMList>
				<BMPart>\eta_i = \frac(w_(t'))(w_t) = \frac{wtp.value}{wt.value} = {etai},</BMPart>
				<BMPart>P = \dot(m)w_t = {mdot.value} \cdot {wt.value} = {P}.</BMPart>
			</BMList>
			Hiermee zijn all gevraagde waarden gevonden.
		</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
