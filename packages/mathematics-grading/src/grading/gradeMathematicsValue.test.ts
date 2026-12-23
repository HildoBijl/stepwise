import { describe, expect, it, vi } from 'vitest'

import { gradeMathematicsValue } from './gradeMathematicsValue.ts'

describe('grading order', () => {
	it('short-circuits prerequisites before the comparison', () => {
		const comparison = vi.fn(() => false)
		const diagnostic = vi.fn(() => ({ code: 'comparisonFailed' }))
		const requirement = vi.fn(() => false)
		const result = gradeMathematicsValue(1, 2, {
			comparison,
			diagnostics: [diagnostic],
			prerequisites: [{ code: 'prerequisiteFailed', test: () => false }],
			requirements: [{ code: 'requirementFailed', test: requirement }],
		})
		expect(result).toEqual({ correct: false, note: { code: 'prerequisiteFailed' } })
		expect(comparison).not.toHaveBeenCalled()
		expect(diagnostic).not.toHaveBeenCalled()
		expect(requirement).not.toHaveBeenCalled()
	})

	it('uses diagnostics for failed comparisons and never evaluates further requirements or note checks', () => {
		const requirement = vi.fn(() => false)
		const noteCheck = vi.fn(() => false)
		const diagnose = vi.fn(() => ({ code: 'wrong', data: { index: 0 } }))
		const unused = vi.fn(() => ({ code: 'unused' }))
		const result = gradeMathematicsValue(1, 2, {
			comparison: () => false,
			diagnostics: [() => undefined, diagnose, unused],
			requirements: [{ code: 'requirement', test: requirement }],
			noteChecks: [{ code: 'exampleNote', test: noteCheck }],
		})
		expect(result).toEqual({ correct: false, note: { code: 'wrong', data: { index: 0 } } })
		expect(diagnose).toHaveBeenCalledWith(1, 2)
		expect(unused).not.toHaveBeenCalled()
		expect(requirement).not.toHaveBeenCalled()
		expect(noteCheck).not.toHaveBeenCalled()
	})

	it('retains the same note with a verdict determined by the check stage', () => {
		const requirement = { code: 'tooFewTerms', test: (answer: number, expected: number) => answer >= expected ? true : { actual: answer, expected } }
		const diagnostic = vi.fn(() => ({ code: 'unexpected' }))
		for (const stage of ['prerequisites', 'requirements', 'noteChecks'] as const) {
			const report = gradeMathematicsValue(1, 2, { comparison: () => true, diagnostics: [diagnostic], [stage]: [requirement] })
			const note = { code: 'tooFewTerms', data: { actual: 1, expected: 2 } }
			expect(report).toEqual({ correct: stage === 'noteChecks', note })
		}
		expect(diagnostic).not.toHaveBeenCalled()
	})

	it('only records the first failed requirement or note check', () => {
		const later = vi.fn(() => false)
		const checks = [{ code: 'passed', test: () => true }, { code: 'failed', test: () => ({}) }, { code: 'later', test: later }]
		expect(gradeMathematicsValue(1, 1, { comparison: () => true, requirements: checks, noteChecks: checks })).toEqual({ correct: false, note: { code: 'failed', data: {} } })
		expect(gradeMathematicsValue(1, 1, { comparison: () => true, noteChecks: checks })).toEqual({ correct: true, note: { code: 'failed', data: {} } })
		expect(later).not.toHaveBeenCalled()
	})

	it('prioritizes the original check on failed grading and skips it for correct answers', () => {
		const originalCheck = { code: 'original', test: vi.fn(() => false) }
		const diagnose = vi.fn(() => ({ code: 'diagnosis' }))
		const check = { code: 'failedCheck', test: () => false }
		const options = { originalCheck, comparison: () => true, diagnostics: [diagnose] }
		const incorrect = { correct: false, note: { code: 'original' } }
		expect(gradeMathematicsValue(1, 2, { ...options, prerequisites: [check] })).toEqual(incorrect)
		expect(gradeMathematicsValue(1, 2, { ...options, comparison: () => false })).toEqual(incorrect)
		expect(gradeMathematicsValue(1, 2, { ...options, requirements: [check] })).toEqual(incorrect)
		expect(diagnose).not.toHaveBeenCalled()
		expect(originalCheck.test).toHaveBeenCalledTimes(3)
		expect(gradeMathematicsValue(1, 2, { ...options, noteChecks: [check] })).toEqual({ correct: true, note: { code: 'failedCheck' } })
		expect(originalCheck.test).toHaveBeenCalledTimes(3)
	})

	it('allows disabling diagnostics and accepts a successful comparison', () => {
		const diagnose = vi.fn(() => ({ code: 'diagnosis' }))
		expect(gradeMathematicsValue(1, 2, { comparison: () => false })).toEqual({ correct: false })
		expect(gradeMathematicsValue(1, 2, { comparison: () => false, diagnostics: false })).toEqual({ correct: false })
		expect(gradeMathematicsValue(1, 1, { comparison: () => true, diagnostics: [diagnose] })).toEqual({ correct: true })
		expect(diagnose).not.toHaveBeenCalled()
	})
})
