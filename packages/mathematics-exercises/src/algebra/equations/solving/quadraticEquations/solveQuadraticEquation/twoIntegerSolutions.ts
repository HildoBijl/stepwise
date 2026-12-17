import { sample, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation, expressionComparisons } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons

// a*x^2+b*x+c=0
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c']

export default buildStepExercise({
	metadata: {
		skill: 'solveQuadraticEquation',
		weight: 2,
		...createStepExerciseMetadata(['substituteANumber', 'substituteANumber', 'calculateSumOfProducts', undefined, 'simplifyFraction']),
		comparisons: { solutionFull: areEquivalent, ans1: areEqualExceptOrder, ans2: areEqualExceptOrder },
	},

	generateParameters({ example }) {
		const a = randomInteger(example ? 2 : -6, 6, { exclude: [0] })
		const x1 = randomInteger(example ? -8 : -12, example ? 8 : 12)
		const x2 = randomInteger(example ? -8 : -12, example ? 8 : 12, { exclude: [x1] })
		const b = -a * (x1 + x2)
		const c = a * x1 * x2
		return { x: sample(variableSet), a: asExpression(a), b: asExpression(b), c: asExpression(c) }
	},

	getSolution({ parameters }) {
		const variables = selectExpressionParameters(parameters, usedVariables, constants)
		const equation = asEquation('a*x^2 + b*x + c = 0').substitute(variables).removeTrivial()
		const solutionFull = asExpression('(-b±sqrt(b^2-4*a*c))/(2a)').substitute(variables).removeTrivial()
		const rootFull = solutionFull.find(term => term.isSqrt())
		if (!rootFull?.isSqrt()) throw new Error('Expected the quadratic formula to contain a square root.')
		const DFull = rootFull.radicand
		const D = DFull.combine()
		const solutionHalfSimplified = asExpression('(-b±sqrt(D))/(2a)').substitute({ ...variables, D }).removeTrivial([], ['simplifyZeroRadicandRoots'])
		const solution = solutionFull.combine()
		const solutionsSplit = solution.getSingular().map(solution => solution.removeTrivial())
		const solutions = solutionsSplit.map(solution => solution.combine())
		const numSolutions = solutions.length
		const equationsSubstituted = solutions.map(solution => equation.substitute({ [variables.x.toString()]: solution }))
		const [ans1, ans2] = solutions
		return { ...parameters, variables, equation, solutionFull, rootFull, DFull, D, solutionHalfSimplified, solution, solutionsSplit, solutions, numSolutions, equationsSubstituted, ans1, ans2 }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading(['a', 'b', 'c'])
			case 2: return unavailableGrading('solutionFull')
			case 3: return unavailableGrading('D')
			case 4: return unavailableGrading('numSolutions')
			case 5: return unavailableGrading(['ans1', 'ans2'])
			default: return unavailableGrading('numSolutions') && unavailableGrading(['ans1', 'ans2'])
		}
	},
})
