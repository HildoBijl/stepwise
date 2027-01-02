import { Expression, type Equation, expressionComparisons, equationComparisons } from '@step-wise/cas'
import { type FieldGradeReport, type GradingData, type GradingResult, combineGrades, gradeFields, gradeUnorderedValues } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import { gradeExpression, gradeEquation, diagnoseEquation } from '@step-wise/mathematics-grading'

const { haveEqualNumericValue, areEquivalent } = expressionComparisons

// Geometry exercises accept equivalent numerical results, including unevaluated roots and trigonometric expressions.
export function gradeNumericExpression(answer: Expression, expected: Expression): FieldGradeReport {
	return gradeExpression(answer, expected, { comparison: haveEqualNumericValue })
}

// Accept both orientations of a ratio equation.
export function gradeRatioEquation(answer: Equation, expected: Equation): FieldGradeReport {
	return gradeEquation(answer, expected, { comparison: compareRatioEquation })
}

function compareRatioEquation(input: Equation, expected: Equation): boolean {
	if (equationComparisons.areEquivalent(input, expected)) return true
	// Reciprocation requires both sides to be nonzero.
	if (areEquivalent(input.left, 0) || areEquivalent(input.right, 0)) return false
	return equationComparisons.areEquivalent(input.invert(), expected)
}

export function gradeTriangleEquation(answer: Equation, expected: Equation, rule: number): FieldGradeReport {
	return gradeEquation(answer, expected, {
		comparison: rule === 0 ? compareRatioEquation : equationComparisons.areEquivalent,
		diagnostics: [(input, solution) => {
			if (rule === 0 && (!input.left.isFraction() || !input.right.isFraction())) return { code: 'sineRuleFractions' }
			if (rule === 1 && ![input.left, input.right].some(side => side.isPower() && side.exponent.equalStructure(2))) return { code: 'cosineRuleSquare' }
			return diagnoseEquation(input, solution)
		}],
	})
}

// Match each submitted answer at most once, even when the student chose the wrong solution count.
export function gradeTriangleAnswers(data: GradingData<{ numSolutions: number }>, base: string, expected: Expression[], withCount: boolean): GradingResult {
	const count = withCount ? data.input.numSolutions : expected.length
	const answerCount = typeof count === 'number' && Number.isInteger(count) && count >= 0 && count <= 2 ? count : 0
	const answers: Record<string, Expression> = {}
	const missing: Record<string, { correct: false }> = {}
	for (let index = 1; index <= answerCount; index++) {
		const field = answerCount === 1 ? base : base + index
		const answer = data.input[field]
		if (answer instanceof Expression) answers[field] = answer
		else missing[field] = { correct: false }
	}
	const singleReport = expected.length === 1 && answerCount === 1 && answers[base] ? gradeNumericExpression(answers[base], expected[0]) : undefined
	const result = singleReport
		? { correct: singleReport.correct, report: { [base]: singleReport } }
		: gradeUnorderedValues(answers, expected, gradeNumericExpression)
	const graded = { correct: result.correct && Object.keys(missing).length === 0, report: { ...result.report, ...missing } }
	return withCount ? combineGrades(gradeFields(data, { numSolutions: gradeMultipleChoice }), graded) : graded
}

type TrigonometrySolution = { rule: number, equation: Equation, ans: Expression, ansRaw: Expression, x?: Expression }

function gradeTrigonometryEquation(answer: Equation, expected: Equation): FieldGradeReport {
	return gradeEquation(answer, expected, {
		diagnostics: [(input, solution) => {
			const left = input.right.isTrigonometricFunction() ? input.right : input.left
			if (!left.isTrigonometricFunction()) return { code: 'missingTrigFunction' }
			if (left.subtype !== solution.left.subtype) return { code: 'wrongTrigFunction' }
			if (!areEquivalent(left, solution.left)) return { code: 'wrongTrigArgument' }
			return { code: 'wrongTrigRatio' }
		}],
	})
}

function gradeTrigonometryAnswer(answer: Expression, expected: Expression, raw: Expression, knownSide?: Expression): FieldGradeReport {
	return gradeExpression(answer, expected, {
		comparison: haveEqualNumericValue,
		diagnostics: [input => {
			if (raw.isInverseTrigonometricFunction()) {
				if (!input.isInverseTrigonometricFunction()) return { code: 'missingInverseTrigFunction' }
				if (input.subtype !== raw.subtype) return { code: 'wrongTrigFunction' }
				return { code: 'wrongTrigRatio' }
			}
			const trig = raw.find(part => part.isTrigonometricFunction())
			if (!input.some(part => part.isTrigonometricFunction())) return { code: 'missingTrigFunction' }
			const actual = input.find(part => part.subtype === trig?.subtype)
			if (!actual || !trig) return { code: 'wrongTrigFunction' }
			if (!areEquivalent(actual.argument, trig.argument)) return { code: 'wrongTrigArgument' }
			if (knownSide && !input.some(part => part.equalStructure(knownSide))) return { code: 'missingGivenSide' }
			if (input.subtype !== raw.subtype) return { code: raw.isFraction() ? 'expectedTrigFraction' : 'expectedTrigProduct' }
			return { code: 'wrongTrigRearrangement' }
		}],
	})
}

export function gradeTrigonometry(data: GradingData<TrigonometrySolution>, step: number): GradingResult {
	switch (step) {
		case 1: return gradeFields(data, { rule: gradeMultipleChoice })
		case 2: return gradeFields(data, { equation: gradeTrigonometryEquation })
		default: return gradeFields(data, { ans: (answer, expected) => gradeTrigonometryAnswer(answer, expected, data.solution!.ansRaw, data.solution!.x) })
	}
}
