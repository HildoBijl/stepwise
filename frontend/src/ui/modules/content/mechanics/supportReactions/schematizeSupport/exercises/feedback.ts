import type { FieldGradeReport } from '@step-wise/grading'

export function checkReactionForceDirections({ fieldReport }: { fieldReport: FieldGradeReport }): string | undefined {
	if (fieldReport.note?.code === 'nonPerpendicularReactionForces') return 'In theorie is dit werkbaar, maar het is veel handiger om je twee krachten loodrecht op elkaar te tekenen.'
}
