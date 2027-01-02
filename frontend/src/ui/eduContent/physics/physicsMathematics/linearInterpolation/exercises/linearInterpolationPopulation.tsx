import { roundTo } from '@step-wise/js-utils'
import { PrecisionNumber } from '@step-wise/physics-core'
import { M, BM } from '@step-wise/math-display'
import { IntegerInput } from '@step-wise/fundamental-inputs'
import { PrecisionNumberInput } from '@step-wise/physics-inputs'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'
import { exercises as physicsExercises } from '@step-wise/physics-exercises'

import { Par } from 'ui/components'
import { createPhysicsStepExerciseComponent } from 'ui/eduTools/exercises/createPhysicsStepExerciseComponent'

// Definition.
const definition = physicsExercises.physicsMathematics.linearInterpolation.exercises.linearInterpolationPopulation
type Content = StepExerciseComponentData<typeof definition>

// Main problem.
function Problem({ solution: { type, year1, year2, pop1, pop2, year, pop } }: Content['Problem']) {
	return type === 1 ? <>
		<Par>In het kleine fictieve dorpje Arcadia woonden in het jaar <M>{year1}</M> in totaal <M>{pop1}</M> mensen. In <M>{year2}</M> waren dit <M>{pop2}</M> mensen. Hoeveel mensen woonden er (afgerond) in <M>{year}</M>? Ga ervan uit dat alle metingen op 1 januari van het betreffende jaar uitgevoerd zijn en dat de populatie lineair toeneemt met de tijd.</Par>
		<StepInputArea>
			<IntegerInput fieldId="pop" prefix={<M>(\rm Aantal) =</M>} label="Aantal mensen" />
		</StepInputArea>
	</> : <>
		<Par>In het fictieve dorpje Arcadia woonden op 1 januari <M>{year1}</M> in totaal <M>{pop1}</M> mensen. Op 1 januari <M>{year2}</M> waren dit <M>{pop2}</M> mensen. In welk jaar woonden er <M>{pop}</M> mensen? Ga ervan uit dat de populatie lineair toeneemt met de tijd.</Par>
		<StepInputArea>
			<IntegerInput fieldId="year" prefix={<M>(\rm Jaar) =</M>} label={`Jaar met ${pop} mensen`} />
		</StepInputArea>
	</>
}

// Step 1.
const step1 = {
	Problem({ solution: { type, year1, year2, pop1, pop2, year, pop } }: Content['Problem']) {
		return type === 1 ? <>
			<Par>Bereken op welk deel <M>x</M> het jaar <M>{year}</M> ligt, ten opzichte van de periode <M>{year1}</M> tot <M>{year2}.</M></Par>
			<StepInputArea>
				<PrecisionNumberInput fieldId="x" prefix={<M>x=</M>} label="Deel van de periode" />
			</StepInputArea>
		</> : <>
			<Par>Bereken op welk deel <M>x</M> het bevolkingsaantal <M>{pop}</M> ligt, ten opzichte van de groei van <M>{pop1}</M> tot <M>{pop2}</M> mensen.</Par>
			<StepInputArea>
				<PrecisionNumberInput fieldId="x" prefix={<M>x=</M>} label="Deel van de groei" />
			</StepInputArea>
		</>
	},
	Solution({ solution: { type, year1, year2, pop1, pop2, x, year, pop } }: Content['Solution']) {
		return type === 1 ? <>
			<Par>Stel, we zijn nu in het jaar <M>{year}.</M> Het aantal gepasseerde jaren sinds de eerste meting is <BM>t - t_1 = {year} - {year1} = {year - year1}.</BM> Het totaal aantal jaren tussen de metingen is <BM>t_2 - t_1 = {year2} - {year1} = {year2 - year1}.</BM> Als deel is dit <BM>x = \frac(t - t_1)(t_2 - t_1) = \frac({year} - {year1})({year2} - {year1}) = \frac({year - year1})({year2 - year1}) = {x}.</BM> Dit is dus het deel van de gepasseerde tijd.</Par>
		</> : <>
			<Par>Stel, we zijn nu in het moment dat er <M>{pop}</M> inwoners zijn. De bevolkingsgroei sinds de eerste meting is <BM>n - n_1 = {pop} - {pop1} = {pop - pop1}.</BM> De totale bevolkingsgroei tussen de metingen is <BM>n_2 - n_1 = {pop2} - {pop1} = {pop2 - pop1}.</BM> Als deel is dit <BM>x = \frac(n - n_1)(n_2 - n_1) = \frac({pop} - {pop1})({pop2} - {pop1}) = \frac({pop - pop1})({pop2 - pop1}) = {x}.</BM> Dit is dus het deel van de totaal behaalde bevolkingsgroei die we nu hebben.</Par>
		</>
	},
}

// Step 2.
const step2 = {
	Problem({ solution: { type, year1, year2, pop1, pop2, pop } }: Content['Problem']) {
		return type === 1 ? <>
			<Par>Uitgaande van dat dit deel van de tijd gepasseerd is, bepaal dan de bevolking (afgerond) op dit moment. Merk op dat de bevolking groeit van <M>{pop1}</M> tot <M>{pop2}.</M></Par>
			<StepInputArea>
				<IntegerInput fieldId="pop" prefix={<M>(\rm Aantal) =</M>} label="Aantal mensen" />
			</StepInputArea>
		</> : <>
			<Par>Uitgaande van dat dit deel van de tijd gepasseerd is, bepaal dan het jaartal op dit moment. Merk op dat de tijdsperiode van <M>{year1}</M> tot <M>{year2}</M> is.</Par>
			<StepInputArea>
				<IntegerInput fieldId="year" prefix={<M>(\rm Jaar) =</M>} label={`Jaar met ${pop} mensen`} />
			</StepInputArea>
		</>
	},
	Solution({ solution: { type, year1, year2, pop1, pop2, x, year, pop, yearUnrounded, popUnrounded } }: Content['Solution']) {
		return type === 1 ?
			<Par>We beginnen al op <M>n_1 = {pop1} (\rm\ mensen).</M> Tijdens de gehele periode is de toename <BM>n_2 - n_1 = {pop2} - {pop1} = {pop2 - pop1} (\rm\ mensen).</BM> We hebben slechts een deel <M>x = {x}</M> van deze toename. Dit is een toename van <BM>x \left(n_2 - n_1\right) = {x} \cdot \left({pop2} - {pop1}\right) = {roundTo(x.number * (pop2 - pop1), 0)} (\rm\ mensen).</BM> De totale hoeveelheid mensen is hiermee <BM>n = n_1 + x\left(n_2 - n_1\right) = {pop1} + {x} \cdot \left({pop2} - {pop1}\right) = {new PrecisionNumber(popUnrounded!).setDecimals(1)} (\rm\ mensen).</BM> Merk op dat het aantal mensen een geheel getal moet zijn, waardoor we dit afronden naar <M>{pop} (\rm\ mensen).</M> Als controle kunnen we checken of dit getal wel tussen <M>{pop1}</M> en <M>{pop2}</M> valt. Dat is inderdaad het geval.</Par> :
			<Par>Het beginjaar is <M>t_1 = {year1} (\rm\ jaar).</M> De gehele periode duurt <BM>t_2 - t_1 = {year2} - {year1} = {year2 - year1} (\rm\ jaar).</BM> Er is slechts een deel <M>x = {x}</M> van deze periode gepasseerd. Dit komt neer op <BM>x \left(t_2 - t_1\right) = {x} \cdot \left({year2} - {year1}\right) = {new PrecisionNumber(x.number * (year2 - year1)).setDecimals(1)} (\rm\ jaar).</BM> Het exacte jaartal is hiermee <BM>t = t_1 + x\left(t_2 - t_1\right) = {year1} + {x} \cdot \left({year2} - {year1}\right) = {new PrecisionNumber(yearUnrounded!).setDecimals(1)}.</BM> Merk op dat alle metingen gedaan zijn op 1 januari (het begin van het jaar) waardoor we het deel achter de komma mogen negeren. Het jaartal is dus simpelweg <M>{year}.</M> Als controle kunnen we nog checken of dit jaartal inderdaad tussen <M>{year1}</M> en <M>{year2}</M> valt. Dat is inderdaad het geval.</Par>
	},
}

// Build.
export const exerciseComponent = createPhysicsStepExerciseComponent(definition, {
	Problem,
	steps: [step1, step2],
})
