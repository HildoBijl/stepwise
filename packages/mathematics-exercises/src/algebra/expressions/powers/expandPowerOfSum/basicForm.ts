import { sample, randomInteger, repeat, fromKeys, fromKeysAndValues } from '@step-wise/js-utils'
import { binomialCoefficient } from '@step-wise/math-tools'
import { repeat as skillRepeat } from '@step-wise/skill-setup'
import { type Expression, asExpression, expressionComparisons } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'
import { expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

// (a*x^b+c*x^d)^e
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e']

// Metadata.
const metadata = {
	skill: 'expandPowerOfSum',
	...createStepExerciseMetadata([skillRepeat('simplifyProductOfPowers', 2), undefined, 'simplifyNumberProduct']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = { x: string, a: number, b: number, c: number, d: number, e: number }
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const a = randomInteger(example ? 2 : -4, 4, { exclude: [-1, 0, 1] })
	const b = randomInteger(1, example ? 1 : 2)
	const c = randomInteger(example ? 2 : -6, 6, { exclude: [-1, 0, 1, -a, a] })
	const d = randomInteger(0, example ? 0 : 1, { exclude: [b] })
	const e = randomInteger(example ? 2 : 3, example || Math.max(Math.abs(a), Math.abs(c)) >= 5 ? 4 : 5)
	return {
		x: sample(variableSet),
		a, b, c, d, e,
	}
}

// Solution.
type ExerciseSolution = ExerciseParameters & {
	variables: Record<string, Expression>
	t1: Expression
	t2: Expression
	expression: Expression
	terms: Expression[]
	termsSimplified: Expression[]
	coefficients: number[]
	sum: Expression
	ans: Expression
	termsNames: `term${number}`[]
	coefficientsNames: `c${number}`[]
	[field: `term${number}`]: Expression
	[field: `c${number}`]: number
}
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']): ExerciseSolution {
	const { e } = parameters
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const t1 = asExpression('a*x^b').substitute(variables).removeTrivial()
	const t2 = asExpression('c*x^d').substitute(variables).removeTrivial()
	const expression = t1.add(t2).toPower(e)
	const terms = repeat(e + 1, n => t1.toPower(e - n).multiply(t2.toPower(n)))
	const termsSimplified = terms.map(term => term.normalize())
	const coefficients = repeat(e + 1, n => binomialCoefficient(e, n))
	const termsMultiplied = coefficients.map((coefficient, index) => asExpression(coefficient).multiply(termsSimplified[index]))
	const sum = termsMultiplied[0].add(...termsMultiplied.slice(1))
	const ans = sum.combine()
	const termsNames = repeat(e + 1, index => `term${index}` as const)
	const coefficientsNames = repeat(e + 1, index => `c${index}` as const)
	return { ...parameters, variables, t1, t2, expression, terms, termsSimplified, coefficients, sum, ans, ...fromKeysAndValues(termsNames, termsSimplified), termsNames, ...fromKeysAndValues(coefficientsNames, coefficients), coefficientsNames }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	const { termsNames, coefficientsNames, expression } = data.solution!
	const comparison = expressionComparisons.areEqualExceptOrder
	switch (step) {
		case 1: return gradeFields<Pick<ExerciseSolution, `term${number}`>>(data, fromKeys(termsNames, () => (answer: Expression, expected: Expression) => gradeExpression(answer, expected, { comparison })))
		case 2: return gradeFields<Pick<ExerciseSolution, `c${number}`>>(data, fromKeys(coefficientsNames, () => gradeInteger))
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { comparison, prerequisites: [requirements.changedFrom(expression), requirements.noUnexpandedBrackets, requirements.noSumsInPowerBases] }) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
