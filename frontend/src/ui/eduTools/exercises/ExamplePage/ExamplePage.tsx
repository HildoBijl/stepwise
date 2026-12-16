import type { SkillId } from '@step-wise/module-tree-definition'

import { LocalExercisePage } from '../containers/ManagedExercise.tsx'

export function ExamplePage({ skillId }: { skillId: SkillId }) {
	return <LocalExercisePage skillId={skillId} mode="example" />
}
