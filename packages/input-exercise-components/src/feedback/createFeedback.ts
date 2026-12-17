import type { ReactNode } from 'react'

import type { GradingFeedbackSnapshot } from '@step-wise/input-components'
import { type FieldGradeReport, type InputExerciseReport, readFieldGradeReport } from '@step-wise/input-exercises'

// Based on a series of feedback checks, set up a getFeedback function for the exercise.
export function createFeedback<TData extends { report: InputExerciseReport | undefined }>(checks: Readonly<Record<string, readonly ((data: TData & { fieldReport: FieldGradeReport }) => ReactNode)[]>>): (data: TData) => GradingFeedbackSnapshot['feedback'] {
	return data => {
		const feedback: Record<string, { message: ReactNode }> = {}
		for (const [fieldId, fieldChecks] of Object.entries(checks)) {
			const fieldReport = readFieldGradeReport(data.report, fieldId)
			if (!fieldReport) continue
			for (const check of fieldChecks) {
				const message = check({ ...data, fieldReport })
				if (message == null || message === false) continue
				feedback[fieldId] = { message }
				break
			}
		}
		return feedback
	}
}
