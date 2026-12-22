import { M, BM } from '@step-wise/math-display'
import { PrecisionNumberInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const solveExponentEquation3 = exercises.physics.physicsMathematics.solveExponentEquation.exercises.solveExponentEquation3
type Content = MonoExerciseComponentData<typeof solveExponentEquation3>

// Problem.
function Problem({ parameters: { a, b, c, d } }: Content['Problem']) {
	return <>
		<Par>Los de vergelijking <M>{a} \cdot x^{c} = {b} \cdot x^{d}</M> op voor <M>x.</M></Par>
		<PrecisionNumberInput fieldId="ans" prefix={<M>x = </M>} label="Antwoord" />
	</>
}

// Solution.
function Solution({ parameters: { a, b, c, d }, solution }: Content['Solution']) {
	if (!solution) return null
	const { power, bDivA, ans } = solution
	return <Par>We beginnen met de vergelijking <BM>{a} \cdot x^{c} = {b} \cdot x^{d}.</BM> We zien dat hier twee exponenten inzitten. Dat is moeilijk op te lossen, dus willen we daar eerst één exponent van maken. Dit kan als we beide kanten van de vergelijking delen door <M>x^{d}.</M> Hiermee vinden we <BM>{a} \cdot \frac(x^{c})(x^{d}) = {b},</BM> wat te vereenvoudigen valt tot <BM>{a} \cdot x^{power} = {b}.</BM> Nu hebben we maar één exponent! Om dit verder op te lossen, brengen we ook nog <M>{a}</M> naar de andere kant. Zo krijgen we <BM>x^{power} = \frac{b}{a} = {bDivA}.</BM> Om ten slotte de macht weg te werken doen we beide kanten van de vergelijking tot de macht <M>\frac(1)({power}).</M> Hiermee vinden we de oplossing <BM>x = {bDivA.texWithParentheses}^(\frac(1)({power})) = {ans}.</BM></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(solveExponentEquation3, { Problem, Solution })
