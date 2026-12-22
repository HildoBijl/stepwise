import { M, BM } from '@step-wise/math-display'
import { PrecisionNumberInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const solveExponentEquation4 = exercises.physics.physicsMathematics.solveExponentEquation.exercises.solveExponentEquation4
type Content = MonoExerciseComponentData<typeof solveExponentEquation4>

// Problem.
function Problem({ parameters: { a, b, c, p } }: Content['Problem']) {
	return <>
		<Par>Los de vergelijking <M>{a} \cdot x^{p} = {b} \cdot x^{p} {c.texWithSign}</M> op voor <M>x.</M></Par>
		<PrecisionNumberInput fieldId="ans" prefix={<M>x = </M>} label="Antwoord" />
	</>
}

// Solution.
function Solution({ parameters: { a, b, c, p }, solution }: Content['Solution']) {
	if (!solution) return null
	const { aMinusB, cDivAMinusB, ans } = solution
	return <Par>We beginnen met de vergelijking <BM>{a} \cdot x^{p} = {b} \cdot x^{p} {c.texWithSign}.</BM> We zien dat hier twee exponenten inzitten. Deze hebben echter dezelfde macht! Dat betekent dat we deze termen samen kunnen voegen. Om in te zien hoe, brengen we eerst <M>{b} \cdot x^{p}</M> naar de andere kant. Zo vinden we <BM>{a} \cdot x^{p} {b.negate().texWithSign} \cdot x^{p} = {c}.</BM> De twee termen links kunnen we nu samenvoegen tot <BM>\left({a} {b.negate().texWithSign}\right) \cdot x^{p} = {c},</BM> wat weer versimpeld kan worden tot <BM>{aMinusB} \cdot x^{p} = {c}.</BM> Nu hebben we maar één exponent! Om dit verder op te lossen, brengen we ook nog <M>{aMinusB}</M> naar de andere kant. Zo krijgen we <BM>x^{p} = \frac{c}{aMinusB} = {cDivAMinusB}.</BM> Om ten slotte de macht weg te werken doen we beide kanten van de vergelijking tot de macht <M>\frac(1)({p}).</M> Hiermee vinden we de oplossing <BM>x = {cDivAMinusB.texWithParentheses}^(\frac(1)({p})) = {ans}.</BM></Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(solveExponentEquation4, { Problem, Solution })
