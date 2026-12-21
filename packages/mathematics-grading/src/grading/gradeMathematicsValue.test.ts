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
		expect(result).toEqual({ correct: false, issue: { code: 'prerequisiteFailed' } })
		expect(comparison).not.toHaveBeenCalled()
		expect(diagnostic).not.toHaveBeenCalled()
		expect(requirement).not.toHaveBeenCalled()
	})

	it('uses diagnostics for failed comparisons and never evaluates further requirements or advisories', () => {
		const requirement = vi.fn(() => false)
		const advisory = vi.fn(() => false)
		const diagnose = vi.fn(() => ({ code: 'wrong', data: { index: 0 } }))
		const unused = vi.fn(() => ({ code: 'unused' }))
		const result = gradeMathematicsValue(1, 2, {
			comparison: () => false,
			diagnostics: [() => undefined, diagnose, unused],
			requirements: [{ code: 'requirement', test: requirement }],
			advisories: [{ code: 'advisory', test: advisory }],
		})
		expect(result).toEqual({ correct: false, issue: { code: 'wrong', data: { index: 0 } } })
		expect(diagnose).toHaveBeenCalledWith(1, 2)
		expect(unused).not.toHaveBeenCalled()
		expect(requirement).not.toHaveBeenCalled()
		expect(advisory).not.toHaveBeenCalled()
	})

	it('treats the same requirement as an issue or advisory according to its placement', () => {
		const requirement = { code: 'tooFewTerms', test: (answer: number, expected: number) => answer >= expected ? true : { actual: answer, expected } }
		const diagnostic = vi.fn(() => ({ code: 'unexpected' }))
		for (const stage of ['prerequisites', 'requirements', 'advisories'] as const) {
			const report = gradeMathematicsValue(1, 2, { comparison: () => true, diagnostics: [diagnostic], [stage]: [requirement] })
			const note = { code: 'tooFewTerms', data: { actual: 1, expected: 2 } }
			expect(report).toEqual(stage === 'advisories' ? { correct: true, advisory: note } : { correct: false, issue: note })
		}
		expect(diagnostic).not.toHaveBeenCalled()
	})

	it('only records the first failed requirement or advisory', () => {
		const later = vi.fn(() => false)
		const checks = [{ code: 'passed', test: () => true }, { code: 'failed', test: () => ({}) }, { code: 'later', test: later }]
		expect(gradeMathematicsValue(1, 1, { comparison: () => true, requirements: checks, advisories: checks })).toEqual({ correct: false, issue: { code: 'failed', data: {} } })
		expect(gradeMathematicsValue(1, 1, { comparison: () => true, advisories: checks })).toEqual({ correct: true, advisory: { code: 'failed', data: {} } })
		expect(later).not.toHaveBeenCalled()
	})

	it('allows disabling diagnostics and accepts a successful comparison', () => {
		const diagnose = vi.fn(() => ({ code: 'diagnosis' }))
		expect(gradeMathematicsValue(1, 2, { comparison: () => false })).toEqual({ correct: false })
		expect(gradeMathematicsValue(1, 2, { comparison: () => false, diagnostics: false })).toEqual({ correct: false })
		expect(gradeMathematicsValue(1, 1, { comparison: () => true, diagnostics: [diagnose] })).toEqual({ correct: true })
		expect(diagnose).not.toHaveBeenCalled()
	})
})
