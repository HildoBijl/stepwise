import { type GradingData, type GradingResult, combineGrades, gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'

// The selected cycle type determines which factors the student can enter.
export function gradeCycleAnalysis(data: GradingData<{ choice: number }>, gradeFactors: () => GradingResult): GradingResult {
	const choice = gradeFields(data, { choice: gradeMultipleChoice })
	if (choice.correct) return combineGrades(choice, gradeFactors())

	// The alternate factors are meaningless for this cycle, so they have no numerical solution.
	const invalidFactors = ['eta', 'epsilon', 'COP'].filter(fieldId => Object.hasOwn(data.input, fieldId))
	const report = Object.fromEntries(invalidFactors.map(fieldId => [fieldId, { correct: false, note: { code: 'invalidCycleFactor' } }]))
	return combineGrades(choice, { report })
}
