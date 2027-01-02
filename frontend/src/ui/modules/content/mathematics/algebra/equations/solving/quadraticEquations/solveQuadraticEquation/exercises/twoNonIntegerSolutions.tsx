import { M, BM } from '@step-wise/math-display'
import { Translation } from '@step-wise/i18n'
import { exercises } from '@step-wise/exercises'
import { type StepExerciseComponentData, StepInputArea } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { Problem, RootInputs } from '../../answers'

import { identifyCoefficients, substituteFormula, calculateDiscriminant, DetermineCountProblem, getCountFeedback } from './shared'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.quadraticEquations.solveQuadraticEquation.exercises.twoNonIntegerSolutions
type Content = StepExerciseComponentData<typeof definition>

// Step 4.
const determineCount = {
	Problem: DetermineCountProblem,
	Solution() {
		return <Translation>
			<Par>When the discriminant is larger than zero, then the equation will have two valid solutions. After all, the plus/minus symbol will result in two different values.</Par>
		</Translation>
	},
}

// Step 5.
const findRoots = {
	Problem({ solution: { x, numSolutions } }: Content['Problem']) {
		return <>
			<Par><Translation>Find the solutions of the given equation and write them down separately from one another, simplified as much as possible.</Translation></Par>
			<StepInputArea><RootInputs x={x} count={numSolutions} /></StepInputArea>
		</>
	},
	Solution({ solution: { x, solutionHalfSimplified, solution, solutionsSplit, solutions, equationsSubstituted } }: Content['Solution']) {
		return <Translation>
			<Par>It is wise to first simplify the expression with the plus/minus. This gets us <BM>{x} = {solutionHalfSimplified} = {solution}.</BM> Once it's been simplified, we enter either a plus or a minus. This gives the two solutions <BM>{x}_1 = {solutionsSplit[0]!} = {solutions[0]!},</BM><BM>{x}_2 = {solutionsSplit[1]!} = {solutions[1]!}.</BM></Par>
			<Par>As final check, we insert the two solutions <M>{x}_1</M> and <M>{x}_2</M> into the original equation. This results in <BM>{equationsSubstituted[0]!},</BM><BM>{equationsSubstituted[1]!}.</BM> With some work, we can verify that both of these equations hold, so the solutions we found are correct.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [identifyCoefficients, substituteFormula, calculateDiscriminant, determineCount, findRoots],
	feedback: { fields: { numSolutions: { defaultMessage: getCountFeedback } } },
})
