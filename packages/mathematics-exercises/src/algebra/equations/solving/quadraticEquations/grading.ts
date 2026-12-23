import { Expression, expressionComparisons } from '@step-wise/cas'
import { type FieldGrader, type GradingData, combineGrades, gradeFields, gradeUnorderedValues } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import { gradeExpression } from '@step-wise/mathematics-grading'

import { gradeSimplifiedAnswer } from '../grading.ts'

export type QuadraticSolution = { numSolutions: number, solutions: Expression[] }

// Expand optional numeric factors of radical sums and place fraction signs in the numerator.
function expandRootFactors(expression: Expression): Expression {
	const expanded = expression.flatten().mapExpressions(part => {
		if (!part.isProduct()) return part
		const factors = part.factors
		const sum = factors.find(factor => factor.isSum())
		const multipliers = factors.filter(factor => factor !== sum)
		if (!sum || !part.some(factor => factor.isRootFunction()) || part.some(factor => factor.isFractionLike()) || !multipliers.every(factor => factor.isInteger() || factor.isRootFunction())) return part
		return sum.mapTerms(term => term.multiply(...multipliers).combine())
	})
	return expanded.flatten(['expandMinusSums', 'removeDoubleNegatives', 'combineMinusSignsInFractions']).mapExpressions(part =>
		part.isMinus() && part.isFractionLike() ? part.numerator.negate().flatten(['expandMinusSums', 'removeDoubleNegatives']).divide(part.denominator) : part)
}

function splitRootFraction(expression: Expression): Expression {
	return expression.simplify(['splitFractions']).combine([], ['combineSumFractions', 'combineNumericFractionsInSums'])
}

// Allow grouped, expanded and separate simplified fractions for irrational roots.
export function gradeRadicalRoot(answer: Expression, expected: Expression) {
	const { areEqualExceptOrder } = expressionComparisons
	return gradeExpression(answer, expected, {
		comparison: (input, correct) => {
			if (areEqualExceptOrder(input, correct) || areEqualExceptOrder(input, splitRootFraction(correct))) return true
			const expandedInput = expandRootFactors(input)
			const expandedCorrect = expandRootFactors(correct)
			if (areEqualExceptOrder(expandedInput, expandedCorrect)) return true
			return areEqualExceptOrder(expandedInput, expandRootFactors(splitRootFraction(expandedCorrect)))
		},
	})
}

// Match each submitted root at most once. A wrong choice of solution count can still yield useful feedback on individual roots.
export function gradeRoots(data: GradingData<QuadraticSolution>, count: number, grade: FieldGrader<Expression>) {
	const { solutions: expected } = data.solution!
	const answers: Record<string, Expression> = {}
	const missing: Record<string, { correct: false }> = {}
	for (let index = 1; index <= count; index++) {
		const field = 'ans' + index
		const answer = data.input[field]
		if (answer instanceof Expression) answers[field] = answer
		else missing[field] = { correct: false }
	}
	if (count === 1 && expected.length === 1 && answers.ans1) {
		const report = grade(answers.ans1, expected[0])
		return { correct: report.correct, report: { ans1: report } }
	}
	const result = gradeUnorderedValues(answers, expected, grade)
	return { correct: result.correct && Object.keys(missing).length === 0, report: { ...result.report, ...missing } }
}

export function gradeSolutionCount(data: GradingData<QuadraticSolution>) {
	return gradeFields(data, { numSolutions: gradeMultipleChoice })
}

export function gradeCountAndRoots(data: GradingData<QuadraticSolution>, grade: FieldGrader<Expression> = gradeSimplifiedAnswer) {
	const count = data.input.numSolutions
	const answerCount = typeof count === 'number' && Number.isInteger(count) && count >= 0 && count <= 3 ? count : 0
	return combineGrades(gradeSolutionCount(data), gradeRoots(data, answerCount, grade))
}
