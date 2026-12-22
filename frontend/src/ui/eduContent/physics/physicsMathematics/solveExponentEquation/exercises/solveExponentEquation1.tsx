import { M, BM } from '@step-wise/math-display'
import { PrecisionNumberInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const solveExponentEquation1 = exercises.physics.physicsMathematics.solveExponentEquation.exercises.solveExponentEquation1
type Content = MonoExerciseComponentData<typeof solveExponentEquation1>

// Problem.
function Problem({ parameters: { a, b, c, p } }: Content['Problem']) {
	return <>
		<Par>Los de volgende vergelijking op voor <M>x</M>: <BM>\frac({a})(x^{p}) = \frac({b})({c.texWithParentheses}^{p})</BM></Par>
		<PrecisionNumberInput fieldId="ans" prefix={<M>x = </M>} label="Antwoord" />
	</>
}

// Solution.
function Solution({ parameters: { a, b, c, p }, solution }: Content['Solution']) {
	if (!solution) return null
	const { aDivBTimesCToP, ans } = solution
	return <Par>We beginnen met de vergelijking <BM>\frac({a})(x^{p}) = \frac({b})({c.texWithParentheses}^{p}).</BM> We zien dat <M>x</M> hier in de noemer van een breuk zit. Dat is onhandig, dus willen we deze eerst omhoog krijgen. Dat kan door beide kanten van de vergelijking te vermenigvuldigen met <M>x^{p}.</M> Zo vinden we <BM>{a} = \frac({b})({c.texWithParentheses}^{p}) \cdot x^{p}.</BM> We willen de exponent met <M>x</M> isoleren. Hiervoor brengen we <M>{b}</M> en <M>{c.texWithParentheses}^{p}</M> naar de andere kant. Het resultaat is <BM>\frac({a} \cdot {c.texWithParentheses}^{p})({b}) = x^{p}.</BM> Dit valt te versimpelen tot <BM>x^{p} = {aDivBTimesCToP}.</BM> Om ten slotte de macht weg te werken doen we beide kanten van de vergelijking tot de macht <M>\frac(1)({p}).</M> Zo vinden we de oplossing <BM>x = {aDivBTimesCToP.texWithParentheses}^(\frac(1)({p})) = {ans}.</BM></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(solveExponentEquation1, { Problem, Solution })
