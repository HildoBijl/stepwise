import { Translation } from '@step-wise/i18n'
import { M, BM } from '@step-wise/math-display'
import { ExpressionInput, validateWithVariables } from '@step-wise/mathematics-inputs'
import { exercises } from '@step-wise/exercises'
import { type MonoExerciseComponentData, useExerciseSolution } from '@step-wise/input-exercise-components'

import { Par } from 'ui/components'
import { createMathematicsMonoExerciseComponent } from 'ui/eduTools/exercises/createMathematicsMonoExerciseComponent'

// Definition.
const negativeExponentToFraction = exercises.mathematics.calculation.powers.rewriteNegativePower.exercises.negativeExponentToFraction
type Content = MonoExerciseComponentData<typeof negativeExponentToFraction>

// Problem.
function Problem() {
	const result = useExerciseSolution<NonNullable<Content['Solution']['solution']>>()
	if (result.status !== 'ready') return null
	const { expression } = result.solution
	return <>
		<Par><Translation>Rewrite the number <M>{expression}</M> to a form without a negative exponent.</Translation></Par>
		<ExpressionInput fieldId="ans" prefix={<M>{expression}=</M>} fullWidth preset="numeric" features={{ roots: false, trigonometry: false, logarithms: false, pi: false, euler: false }} validateDomainValue={validateWithVariables([])} />
	</>
}

// Solution.
function Solution({ solution }: Content['Solution']) {
	if (!solution) return null
	const { expression, ans, simplified } = solution
	return <Par><Translation>According to the rule <M>a^(-b) = \frac(1)(a^b)</M> we may directly rewrite the number to <BM>{expression} = {ans}.</BM> Optionally, we may simplify this further to <M>{simplified}</M>.</Translation></Par>
}

// Build.
export const exerciseComponent = createMathematicsMonoExerciseComponent(negativeExponentToFraction, { Problem, Solution })
