import type { Expression } from '@step-wise/cas'
import { type FieldGrader, type GradingData, gradeFields } from '@step-wise/grading'
import { gradeExpression } from '@step-wise/mathematics-grading'

import { gradeSimplifiedAnswer } from '../../grading.ts'

import { type QuadraticSolution, gradeCountAndRoots, gradeRadicalRoot, gradeRoots, gradeSolutionCount } from '../grading.ts'

type Solution = QuadraticSolution & { a: Expression, b: Expression, c: Expression, solutionFull: Expression, D: Expression }

function gradeQuadratic(data: GradingData<Solution>, step: number, grade: FieldGrader<Expression>) {
	switch (step) {
		case 1: return gradeFields(data, { a: gradeSimplifiedAnswer, b: gradeSimplifiedAnswer, c: gradeSimplifiedAnswer })
		case 2: return gradeFields(data, { solutionFull: gradeExpression })
		case 3: return gradeFields(data, { D: gradeSimplifiedAnswer })
		case 4: return gradeSolutionCount(data)
		case 5: return gradeRoots(data, data.solution!.numSolutions, grade)
		default: return gradeCountAndRoots(data, grade)
	}
}

export function gradeInput(data: GradingData<Solution>, step: number) {
	return gradeQuadratic(data, step, gradeSimplifiedAnswer)
}

export function gradeNonIntegerSolutions(data: GradingData<Solution>, step: number) {
	return gradeQuadratic(data, step, gradeRadicalRoot)
}
