import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression, asEquation } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeMultiplication } from './grading.ts'

// Multiply a*x+b+c/x+d/x^2=0 by ex^n.

// Metadata.
const metadata = {
	skill: 'multiplyAllEquationTerms',
	...createStepExerciseMetadata(['multiplyBothEquationSides', 'expandBrackets', 'simplifyFractionWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e', 'n']
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return {
		x: sample(variableSet),
		a: randomInteger(-8, 8, { exclude: [-1, 0, 1] }),
		b: randomInteger(-8, 8, { exclude: [0] }),
		c: randomInteger(-8, 8, { exclude: [-1, 0, 1] }),
		d: example ? 0 : randomInteger(-8, 8, { exclude: [0] }),
		e: randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1] }),
		n: example ? 1 : randomInteger(1, 3),
		aLeft: example ? true : randomBoolean(),
		bLeft: randomBoolean(),
		cLeft: randomBoolean(),
		dLeft: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Assemble the equation.
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const terms = ['a*x', 'b', 'c/x', 'd/x^2'].map(term => asExpression(term).substitute(variables))
	const termsLeft = [parameters.aLeft, parameters.bLeft, parameters.cLeft, parameters.dLeft]
	let left = asExpression(0)
	let right = asExpression(0)
	terms.forEach((term, index) => {
		if (termsLeft[index]) left = left.add(term)
		else right = right.add(term)
	})
	const equation = asEquation({ left, right }).removeTrivial()
	const factor = asExpression('e*x^n', { interpretEAsConstant: false }).substitute(variables).removeTrivial()

	// Manipulate the equation.
	const form = equation.multiplyLeft(factor).flatten()
	const expandedIntermediate = form.removeTrivial(['expandProductsOfSums', 'expandMinusSums'])
	const expanded = expandedIntermediate.cancel(['expandProductsOfSums', 'combineProductFractions', 'combineLikeFactors'])
	const ans = expanded.combine()
	return { ...parameters, variables, equation, factor, form, expandedIntermediate, expanded, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeMultiplication })
