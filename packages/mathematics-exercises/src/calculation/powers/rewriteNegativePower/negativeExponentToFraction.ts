import { randomInteger } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeExpression, expressionRequirements } from '@step-wise/mathematics-grading'

import { buildMonoExercise } from '#mathematicsExerciseBuilding'

// a^(-b) => 1/a^b

// Metadata.
const metadata = { skill: 'rewriteNegativePower' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return {
		a: randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1] }),
		b: randomInteger(2, example ? 5 : 8),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const expression = asExpression('a^(-b)').substitute(parameters).removeTrivial()
	const ans = asExpression('1/a^b').substitute(parameters).removeTrivial()
	const simplified = ans.combine()
	return { ...parameters, expression, ans, simplified }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeExpression(answer, expected, { prerequisites: [expressionRequirements.changedFrom(data.solution!.expression), expressionRequirements.noNegativeExponents] }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
