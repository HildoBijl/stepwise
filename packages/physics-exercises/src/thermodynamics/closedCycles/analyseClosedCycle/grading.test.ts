import { expect, it, vi } from 'vitest'

import { gradeCycleAnalysis } from './grading.ts'

it('grades the factors only for the correct cycle type', () => {
	const gradeFactors = vi.fn(() => ({ correct: true, report: { eta: { correct: true } } }))
	const result = gradeCycleAnalysis({ input: { choice: 0, eta: 0.4 }, solution: { choice: 0 } }, gradeFactors)
	expect(result.correct).toBe(true)
	expect(result.report.choice?.correct).toBe(true)
	expect(result.report.eta?.correct).toBe(true)
	expect(gradeFactors).toHaveBeenCalledOnce()
})

it('reports submitted factors that have no meaning for the cycle', () => {
	const gradeFactors = vi.fn()
	const result = gradeCycleAnalysis({ input: { choice: 1, epsilon: 2, COP: 3 }, solution: { choice: 0 } }, gradeFactors)
	expect(result.correct).toBe(false)
	expect(result.report.choice?.correct).toBe(false)
	expect(result.report.epsilon).toEqual({ correct: false, note: { code: 'invalidCycleFactor' } })
	expect(result.report.COP).toEqual({ correct: false, note: { code: 'invalidCycleFactor' } })
	expect(gradeFactors).not.toHaveBeenCalled()
})
