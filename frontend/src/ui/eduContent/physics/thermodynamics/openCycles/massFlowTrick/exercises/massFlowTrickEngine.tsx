import { M, BM } from '@step-wise/math-display'
import { QuantityInput } from '@step-wise/physics-inputs'
import { exercises } from '@step-wise/exercises'
import type { MonoExerciseComponentData } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createPhysicsMonoExerciseComponent } from 'ui/eduTools/exercises/createPhysicsMonoExerciseComponent'

// Definition.
const massFlowTrickEngine = exercises.physics.thermodynamics.openCycles.massFlowTrick.exercises.massFlowTrickEngine
type Content = MonoExerciseComponentData<typeof massFlowTrickEngine>

// Problem.
function Problem({ parameters: { rho, mdot } }: Content['Problem']) {
	return <>
		<Par>Een vliegtuig vliegt op grote hoogte. De lucht heeft hier een dichtheid van <M>{rho}.</M> De motor van het vliegtuig (een gasturbine) heeft een massastroom van <M>{mdot}.</M> Bereken de volumestroom van lucht die aangezogen wordt.</Par>
		<QuantityInput fieldId="Vdot" prefix={<M>\dot(V) =</M>} label="Volumestroom lucht" positive />
	</>
}

// Solution.
function Solution({ parameters: { mdot, rho }, solution }: Content['Solution']) {
	if (!solution) return null
	const { v, Vdot } = solution
	return <Par>Er zijn tweede manieren om dit op te lossen. De ietwat lange manier is om eerst vanuit de dichtheid <M>\rho</M> het specifieke volume <M>v</M> van de lucht te berekenen. Dit kan via <BM>v = \frac(1)(\rho) = \frac(1){rho.value} = {v}.</BM> Vervolgens volgt de volumestroom als <BM>\dot(V) = \dot(m)v = {mdot.value} \cdot {v.value} = {Vdot}.</BM> De short-cut hier is om dit gelijk vanuit de dichtheid te berekenen als <BM>\dot(V) = \frac(\dot(m))(\rho) = \frac{mdot.value}{rho.value} = {Vdot}.</BM> Dit is een relatief hoge volumestroom, maar aangezien een vliegtuig ook relatief snel vliegt is dit prima haalbaar.</Par>
}

// Build.
export const exerciseComponent = createPhysicsMonoExerciseComponent(massFlowTrickEngine, { Problem, Solution })
