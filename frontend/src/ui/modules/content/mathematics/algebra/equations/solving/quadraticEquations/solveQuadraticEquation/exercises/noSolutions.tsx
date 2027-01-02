import { Translation } from '@step-wise/i18n'
import { exercises } from '@step-wise/exercises'

import { Par } from 'ui/components'
import { createMathematicsStepExerciseComponent } from 'ui/eduTools/exercises/createMathematicsStepExerciseComponent'

import { Problem } from '../../answers'

import { identifyCoefficients, substituteFormula, calculateDiscriminant, DetermineCountProblem, getCountFeedback } from './shared'

// Definition.
const definition = exercises.mathematics.algebra.equations.solving.quadraticEquations.solveQuadraticEquation.exercises.noSolutions

// Step 4.
const determineCount = {
	Problem: DetermineCountProblem,
	Solution() {
		return <Translation>
			<Par>Because the value within the square root (the discriminant) is negative, the square root is impossible to evaluate. There are hence no possible solutions to the quadratic equation.</Par>
		</Translation>
	},
}

// Build.
export const exerciseComponent = createMathematicsStepExerciseComponent(definition, {
	Problem,
	steps: [identifyCoefficients, substituteFormula, calculateDiscriminant, determineCount],
	feedback: { fields: { numSolutions: { defaultMessage: getCountFeedback } } },
})
