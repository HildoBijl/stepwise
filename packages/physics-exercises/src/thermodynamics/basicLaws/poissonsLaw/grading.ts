import { type GradingData, type GradingResult } from '@step-wise/grading'
import { Quantity } from '@step-wise/physics-core'
import { type QuantityGradingOptions, gradeQuantity } from '@step-wise/physics-grading'

// Grade both quantities together, since the ratio in Poisson's law requires equal units.
export function gradeMatchingUnits<TKey extends string>(data: GradingData<Record<TKey, Quantity>>, first: TKey, second: TKey, options: QuantityGradingOptions): GradingResult {
	const a = data.input[first]
	const b = data.input[second]
	if (!(a instanceof Quantity) || !(b instanceof Quantity) || !data.solution) throw new Error('Missing quantities or solution for paired grading.')
	const firstReport = gradeQuantity(a, data.solution[first], options)
	const secondReport = gradeQuantity(b, data.solution[second], options)
	if (firstReport.correct && secondReport.correct && !a.unit.equals(b.unit, { target: 'unchanged' })) {
		const mismatch = { correct: false, note: { code: 'differentPairedUnits' } }
		return { correct: false, report: { [first]: mismatch, [second]: mismatch } }
	}
	return { correct: firstReport.correct && secondReport.correct, report: { [first]: firstReport, [second]: secondReport } }
}
