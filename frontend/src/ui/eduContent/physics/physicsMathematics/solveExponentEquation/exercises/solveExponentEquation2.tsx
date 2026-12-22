import { M, BM } from '@step-wise/math-display'
import { PrecisionNumberInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const solveExponentEquation2 = exercises.physics.physicsMathematics.solveExponentEquation.exercises.solveExponentEquation2
type Content = MonoExerciseComponentData<typeof solveExponentEquation2>

// Problem.
function Problem({ parameters: { a, b, p, c } }: Content['Problem']) {
	return <>
		<Par>Los de vergelijking <M>{a} {b.texWithSign} \cdot x^{p} = {c}</M> op voor <M>x.</M></Par>
		<PrecisionNumberInput fieldId="ans" prefix={<M>x = </M>} label="Antwoord" />
	</>
}

// Solution.
function Solution({ parameters: { a, b, p, c }, solution }: Content['Solution']) {
	if (!solution) return null
	const { cMinusA, cMinusADivB, ans } = solution
	return <Par>We beginnen met de vergelijking <BM>{a} {b.texWithSign} \cdot x^{p} = {c}.</BM> We willen de exponent isoleren (als enige aan één kant hebben). Hiervoor brengen we eerst <M>{a}</M> naar de andere kant, via <BM>{b} \cdot x^{p} = {c} {a.negate().texWithSign} = {cMinusA}.</BM> Vervolgens willen we ook <M>{b}</M> wegwerken. Dit lukt als we beide kanten hierdoor delen. Dat geeft ons <BM>x^{p} = \frac{cMinusA}{b} = {cMinusADivB}.</BM> Nu hebben we de exponent geïsoleerd. Om vervolgens nog de macht weg te werken, doen we beide kanten van de vergelijking tot de macht <M>\frac(1)({p}).</M> Hiermee vinden we de oplossing <BM>x = {cMinusADivB.texWithParentheses}^(\frac(1)({p})) = {ans}.</BM></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(solveExponentEquation2, { Problem, Solution })
