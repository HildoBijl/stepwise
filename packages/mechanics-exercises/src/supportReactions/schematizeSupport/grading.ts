import { anglesEqual } from '@step-wise/js-utils'
import { type Load, isForce } from '@step-wise/engineering-mechanics'
import type { FieldGradeReport } from '@step-wise/grading'
import { gradeFreeBodyDiagram } from '@step-wise/mechanics-grading'

// Independent reaction forces are valid, but perpendicular components are easier to use in equilibrium equations.
export function gradeTwoForceSupport(answer: readonly Load[], expected: readonly Load[]): FieldGradeReport {
	const report = gradeFreeBodyDiagram(answer, expected, { reactionLoads: 'all' })
	if (!report.correct) return report
	const forces = answer.filter(isForce)
	if (forces.length === 2 && !anglesEqual(forces[0].angle, forces[1].angle + Math.PI / 2, Math.PI)) return { ...report, note: { code: 'nonPerpendicularReactionForces' } }
	return report
}
