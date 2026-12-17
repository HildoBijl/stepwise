import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { gcd } from '@step-wise/math-tools'
import { asEquation, expressionComparisons } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons

// a*x/b = c/d.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd']

export default buildStepExercise({
	metadata: {
		skill: 'solveProductEquation',
		...createStepExerciseMetadata(['moveEquationFactor', 'simplifyFraction', 'checkEquationSolution']),
		comparisons: {
			isolated: { compareSide: areEquivalent, allowSideSwitch: true },
			ans: areEqualExceptOrder,
			checkLeft: areEqualExceptOrder,
			checkRight: areEqualExceptOrder,
		},
	},

	generateParameters({ example }) {
		const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
		const b = example ? 1 : randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a] })
		const c = randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a, b, -b] })
		const d = randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a, b, -b, c, -c] })
		return {
			x: sample(variableSet),
			a, b, c, d,
			switchSides: randomBoolean(), // Do we switch equation sides?
		}
	},

	getSolution({ parameters }) {
		const { switchSides } = parameters
		const variables = selectExpressionParameters(parameters, usedVariables, constants)
		const baseEquation = asEquation('ax/b=c/d').substitute(variables).removeTrivial()
		const equation = switchSides ? baseEquation.switchSides() : baseEquation.self()
		const baseIsolated = asEquation('x = (cb)/(da)').substitute(variables).flatten()
		const isolated = switchSides ? baseIsolated.switchSides() : baseIsolated.self()
		const isolatedSolution = switchSides ? isolated.left : isolated.right
		const isolatedSolutionSimplified = isolatedSolution.mergeNumbers(['combineMinusSignsInFractions'], ['combineNumbersInFractions'])
		const fractionGcd = gcd(isolatedSolutionSimplified.numerator.toNumber(), isolatedSolutionSimplified.denominator.toNumber())
		const canSimplifyFraction = fractionGcd !== 1
		const ans = isolatedSolution.normalize()
		const equationWithSolution = equation.substitute({ [parameters.x]: ans })
		const checkLeft = equationWithSolution.left.normalize()
		const checkRight = equationWithSolution.right.normalize()
		const canNumberSideBeSimplified = !areEqualExceptOrder(switchSides ? equationWithSolution.left : equationWithSolution.right, switchSides ? checkLeft : checkRight)
		return { ...parameters, variables, equation, isolated, isolatedSolution, isolatedSolutionSimplified, fractionGcd, canSimplifyFraction, ans, equationWithSolution, checkLeft, checkRight, canNumberSideBeSimplified }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('isolated')
			case 3: return unavailableGrading(['checkLeft', 'checkRight'])
			default: return unavailableGrading('ans')
		}
	},
})
