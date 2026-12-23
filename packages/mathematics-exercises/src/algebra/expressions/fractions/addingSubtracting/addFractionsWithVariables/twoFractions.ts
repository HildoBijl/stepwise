import { sample, randomInteger, randomBoolean, repeat, randomIndices } from '@step-wise/js-utils'
import { type Expression, asExpression, expressionComparisons, expressionOperations } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// (a*x+b)/(c*x+d) +/- (e*x+f)/(g*x+h).

// Metadata.
const metadata = {
	skill: 'addFractionsWithVariables',
	...createStepExerciseMetadata(['cancelFractionFactors', 'expandDoubleBrackets', 'addLikeFractionsWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
function generateParameters() {
	const parameters = repeat(8, index => randomInteger(index % 2 === 0 ? 2 : -8, 8, { exclude: [-1, 0, 1] }))
	const deactivate = randomIndices(3, { count: 2 }).map(index => [0, 1, 3][index])
	parameters[deactivate[0]] = 0
	parameters[deactivate[1] + 4] = 0
	const [a, b, c, d, e, f, g, h] = parameters
	return {
		x: sample(variableSet),
		a, b, c, d, e, f, g, h,
		plus: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { areEqualExceptOrder } = expressionComparisons
const { multiplyNumeratorAndDenominator } = expressionOperations
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const fractions = ['(a*x+b)/(c*x+d)', '(e*x+f)/(g*x+h)'].map(str => asExpression(str, { interpretEAsConstant: false }).substitute(variables).removeTrivial())
	const joinFractions = (items: Expression[]) => items[0].add(parameters.plus ? items[1] : items[1].negate()).removeTrivial()
	const expression = joinFractions(fractions)
	const fractionsWithSameDenominator = fractions.map((fraction, index) => multiplyNumeratorAndDenominator(fraction, fractions[1 - index].denominator, { putAtStart: index === 1 }))
	const sameDenominator = joinFractions(fractionsWithSameDenominator)
	const fractionsWithBracketsExpanded = fractionsWithSameDenominator.map(fraction => fraction.mapNumerator(numerator => numerator.cancel(['expandProductsOfSums', 'combineLikeFactors', 'combineLikeTerms'])))
	const bracketsExpanded = joinFractions(fractionsWithBracketsExpanded)
	const ans = bracketsExpanded.cancel(['combineSumFractions', 'combineProductFractions', 'sortProducts']).mapNumerator(numerator => numerator.cancel(['expandProductsOfSums', 'combineLikeTerms', 'sortSums']))
	const ansCleaned = ans.normalize([], ['cancelPolynomialFactors', 'expandProductsOfSums'])
	const isFurtherSimplificationPossible = !areEqualExceptOrder(ans, ansCleaned)
	return { ...parameters, variables, fractions, expression, sameDenominator, bracketsExpanded, ans, ansCleaned, isFurtherSimplificationPossible }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
