import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { type Expression, asExpression } from '@step-wise/cas'
import type { StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// (ax+b)(cx^2+dx+e) = ...
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'f']

// Metadata.
const metadata = {
	skill: 'expandDoubleBrackets',
	...createStepExerciseMetadata(['expandBrackets', 'expandBrackets', 'mergeSimilarTerms']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = { x: string, a: number, b: number, c: number, d: number, f: number, switch: boolean }
function generateParameters() {
	return {
		x: sample(variableSet),
		a: randomInteger(-8, 8, { exclude: [0] }),
		b: randomInteger(-8, 8, { exclude: [0] }),
		c: randomInteger(-8, 8, { exclude: [0] }),
		d: randomInteger(-8, 8, { exclude: [0] }),
		f: randomInteger(-8, 8, { exclude: [0] }),
		switch: randomBoolean(),
	}
}

// Solution.
type ExerciseSolution = ExerciseParameters & {
	variables: Record<string, Expression>
	factor1: Expression
	factor2: Expression
	expression: Expression
	firstExpanded: Expression
	allExpanded: Expression
	ans: Expression
	xFactors1: Expression[]
	xFactors2: Expression[]
	xFactors1Merged: Expression
	xFactors2Merged: Expression
}
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']): ExerciseSolution {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const factor1 = asExpression(parameters.switch ? 'a*x+b' : 'b+a*x').substitute(variables).removeTrivial()
	const factor2 = asExpression(parameters.switch ? 'c*x^2+d*x+f' : 'f+d*x+c*x^2').substitute(variables).removeTrivial()
	const expression = factor1.multiply(factor2).flatten()
	const firstExpanded = factor1.terms[0].multiply(factor2).add(factor1.terms[1].multiply(factor2)).flatten()
	const allExpanded = firstExpanded.mergeNumbers(['expandProductsOfSums', 'expandMinusSums', 'combineLikeFactors'])
	const ans = allExpanded.combine()
	const hasFactor = (term: Expression, factor: Expression): boolean => term.equalStructure(factor) || (term.isProduct() && term.factors.some(termFactor => termFactor.equalStructure(factor))) || (term.isMinus() && hasFactor(term.argument, factor))
	const xFactors1 = allExpanded.terms.filter(term => hasFactor(term, variables.x))
	const xFactors2 = allExpanded.terms.filter(term => hasFactor(term, variables.x.toPower(2)))
	const xFactors1Merged = xFactors1[0].add(xFactors1[1]).normalize()
	const xFactors2Merged = xFactors2[0].add(xFactors2[1]).normalize()
	return { ...parameters, variables, factor1, factor2, expression, firstExpanded, allExpanded, ans, xFactors1, xFactors2, xFactors1Merged, xFactors2Merged }
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
