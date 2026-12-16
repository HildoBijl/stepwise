import type { SkillId } from '@step-wise/module-tree-definition'

import { LocalExercisePage } from '../containers/ManagedExercise.tsx'

export function ExercisePageForStranger({ skillId }: { skillId: SkillId }) {
	return <LocalExercisePage skillId={skillId} mode="practice" />
}
