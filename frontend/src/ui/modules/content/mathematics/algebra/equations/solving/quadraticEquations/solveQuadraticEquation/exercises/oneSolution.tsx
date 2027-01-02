import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { Problem, RootInputs } from '../../answers'

import { identifyCoefficients, substituteFormula, calculateDiscriminant, DetermineCountProblem, getCountFeedback } from './shared'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.quadraticEquations.solveQuadraticEquation.examples.oneSolution
type Content = StepExerciseComponentData<typeof definition>

// Step 4.
const determineCount = {
	Problem: DetermineCountProblem,
	Solution() {
		return <Translation>
			<Par>When the square root reduces to zero, the plus/minus in the solution vanishes and the equation will have exactly one solution.</Par>
		</Translation>
	},
}

// Step 5.
const findRoots = {
	Problem({ solution: { x, numSolutions } }: Content['Problem']) {
		return <>
			<Par><Translation>Write down the final solution of the given equation, simplified as much as possible.</Translation></Par>
			<StepInputArea><RootInputs x={x} count={numSolutions} /></StepInputArea>
		</>
	},
	Solution({ solution: { x, solutionHalfSimplified, ans1, equationsSubstituted } }: Content['Solution']) {
		return <Translation>
			<Par>By calculating <M>{solutionHalfSimplified}</M> we can reduce it to a single number <M>{x} = {ans1}</M>.</Par>
			<Par>As final check, we insert the solution <M>{x}</M> into the original equation, <BM>{equationsSubstituted}.</BM> This indeed holds, so the solution we have found is correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [identifyCoefficients, substituteFormula, calculateDiscriminant, determineCount, findRoots],
	feedback: { fields: { numSolutions: { defaultMessage: getCountFeedback } } },
})
