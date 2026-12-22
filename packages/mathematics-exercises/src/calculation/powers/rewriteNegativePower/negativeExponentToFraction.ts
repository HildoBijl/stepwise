import { randomInteger } from '@step-wise/js-utils'
import { type Expression, asExpression } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeExpression, expressionRequirements } from '@step-wise/mathematics-grading'

import { buildMonoExercise } from '#mathematicsExerciseBuilding'

// a^(-b) => 1/a^b

// Metadata.
const metadata = { skill: 'rewriteNegativePower' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { a: number, b: number }
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return {
		a: randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1] }),
		b: randomInteger(2, example ? 5 : 8),
	}
}

// Solution.
type ExerciseSolution = { a: number, b: number, expression: Expression, ans: Expression, simplified: Expression }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']) {
	const expression = asExpression('a^(-b)').substitute(parameters).removeTrivial()
	const ans = asExpression('1/a^b').substitute(parameters).removeTrivial()
	const simplified = ans.combine()
	return { ...parameters, expression, ans, simplified }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeExpression(answer, expected, { prerequisites: [expressionRequirements.changedFrom(data.solution!.expression), expressionRequirements.noNegativeExponents] }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
