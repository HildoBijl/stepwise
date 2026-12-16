import { useParams } from 'react-router-dom'

import { useTextTranslation } from '@step-wise/i18n'
import { ensureSkillId } from '@step-wise/module-tree'

import { ErrorNote } from 'ui/components/flow'
import { TitleItem } from 'ui/routingTools'

import { LocalExercisePage } from './ManagedExercise.tsx'

export function BlankExercise() {
	const missingExerciseName = useTextTranslation({ folder: ['eduTools'], catalog: 'exercises', group: ['loadingNotes'], id: 'missingExerciseName', source: 'The URL has no exercise name in it.' })
	const { skillId, exerciseName } = useParams()
	if (!skillId || !exerciseName) return <ErrorNote text={missingExerciseName} />
	const selectedSkill = ensureSkillId(skillId, { allowCaseInsensitiveMatch: true })
	return <LocalExercisePage skillId={selectedSkill} exerciseId={exerciseName} mode="demo" />
}

export function ExerciseName() {
	const { skillId, exerciseName } = useParams()
	return <TitleItem name={`${skillId}.${exerciseName}`} />
}
