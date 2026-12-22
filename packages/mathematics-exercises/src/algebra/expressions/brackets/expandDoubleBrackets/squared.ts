import { sample, randomInteger } from '@step-wise/js-utils'
import { type Expression, asExpression } from '@step-wise/cas'
import type { StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeSquaredInput as gradeInput } from './grading.ts'

// (ax^p+bx^q)^2
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'p', 'q']

// Metadata.
const metadata = {
	skill: 'expandDoubleBrackets',
	...createStepExerciseMetadata(['rewritePower', 'expandBrackets', 'expandBrackets', 'mergeSimilarTerms']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = { x: string, a: number, b: number, p: number, q: number }
function generateParameters() {
	const p = randomInteger(0, 3)
	const q = randomInteger(0, 3, { exclude: [p] })
	return {
		x: sample(variableSet),
		a: randomInteger(-8, 8, { exclude: [0] }),
		b: randomInteger(-8, 8, { exclude: [0] }),
		p, q,
	}
}

// Solution.
type ExerciseSolution = ExerciseParameters & {
	variables: Record<string, Expression>
	factor: Expression
	expression: Expression
	multiplication: Expression
	firstExpanded: Expression
	allExpanded: Expression
	jointFactor: Expression
	ans: Expression
	xFactors: Expression[]
	xFactorsMerged: Expression
}
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']): ExerciseSolution {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const factor = asExpression('a*x^p+b*x^q').substitute(variables).removeTrivial()
	const expression = factor.toPower(2)
	const multiplication = factor.multiply(factor).flatten()
	const firstExpanded = factor.terms[0].multiply(factor).add(factor.terms[1].multiply(factor)).flatten()
	const allExpanded = firstExpanded.mergeNumbers(['expandProductsOfSums', 'expandMinusSums', 'combineLikeFactors'])
	const jointFactor = asExpression('x^(p+q)').substitute(variables).normalize()
	const ans = allExpanded.combine()
	const xPowerToMerge = variables.x.toPower(parameters.p + parameters.q).mergeNumbers()
	const hasXPowerToMerge = (term: Expression): boolean => term.equalStructure(xPowerToMerge) || (term.isProduct() && term.factors.some(factor => factor.equalStructure(xPowerToMerge))) || (term.isMinus() && hasXPowerToMerge(term.argument))
	const xFactors = allExpanded.terms.filter(term => hasXPowerToMerge(term))
	const xFactorsMerged = xFactors[0].add(xFactors[1]).normalize()
	return { ...parameters, variables, factor, expression, multiplication, firstExpanded, allExpanded, jointFactor, ans, xFactors, xFactorsMerged }
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
