import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// (a*x*(x+b))/(fx) +/- (c*x^2+d*x+e)/(fx).

// Metadata.
const metadata = {
	skill: 'addLikeFractionsWithVariables',
	...createStepExerciseMetadata([undefined, 'expandBrackets', 'mergeSimilarTerms']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e', 'f']
function generateParameters() {
	const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = randomInteger(-8, 8, { exclude: [0] })
	const c = randomInteger(-3, 3, { exclude: [0] })
	const d = randomInteger(-8, 8, { exclude: [0] })
	const e = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const f = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	return {
		x: sample(variableSet),
		a, b, c, d, e, f,
		switch: randomBoolean(),
		plus: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { areEqualExceptOrder } = expressionComparisons
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const fractions = ['(a*x*(x+b))/(fx)', '(c*x^2+d*x+e)/(f*x)'].map(str => asExpression(str, { interpretEAsConstant: false }).substitute(variables).removeTrivial([], ['combineMinusSignsInFractions']))
	const expression = (parameters.plus ? fractions[parameters.switch ? 1 : 0].add(fractions[parameters.switch ? 0 : 1]) : fractions[parameters.switch ? 1 : 0].subtract(fractions[parameters.switch ? 0 : 1])).removeTrivial([], ['combineMinusSignsInFractions'])
	const singleFraction = (parameters.plus ? fractions[parameters.switch ? 1 : 0].numerator.add(fractions[parameters.switch ? 0 : 1].numerator) : fractions[parameters.switch ? 1 : 0].numerator.subtract(fractions[parameters.switch ? 0 : 1].numerator)).divide(fractions[0].denominator).removeTrivial([], ['combineMinusSignsInFractions'])
	const bracketsExpanded = singleFraction.removeTrivial(['expandProductsOfSums', 'combineLikeFactors', 'combineNumbersInProducts'], ['combineMinusSignsInFractions']).mapExpressions(child => child.isPower() ? child.combine() : child)
	const ans = bracketsExpanded.cancel(['combineLikeTerms'], ['factorMinusSignsOutOfFractionSums', 'combineMinusSignsInFractions'])
	const ansCleaned = ans.normalize()
	const isFurtherSimplificationPossible = !areEqualExceptOrder(ans, ansCleaned)
	return { ...parameters, variables, expression, singleFraction, bracketsExpanded, ans, ansCleaned, isFurtherSimplificationPossible }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
