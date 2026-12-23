import { type Equation, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { gradeEquation } from '@step-wise/mathematics-grading'

import { type QuadraticSolution, gradeCountAndRoots, gradeRadicalRoot } from '../grading.ts'

type Solution = QuadraticSolution & { equation: Equation, standardForm: Equation }

export function gradeInput(data: GradingData<Solution>, step: number) {
	if (step === 1) return gradeFields(data, { standardForm: (answer, expected) => gradeEquation(answer, expected, {
		original: data.solution!.equation,
		comparison: { compareLeft: expressionComparisons.areConstantMultiples, compareRight: expressionComparisons.areExactlyEqual },
	}) })
	return gradeCountAndRoots(data, gradeRadicalRoot)
}
