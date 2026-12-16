import type { ComponentProps, ComponentType } from 'react'

import type { ExerciseCollection } from '@step-wise/exercise-manager'
import { getAllExercises, getExamples, getExercises } from '@step-wise/exercises'
import { TranslationGroup } from '@step-wise/i18n'
import type { InputExerciseOptions } from '@step-wise/input-exercise-components'
import { getSkill } from '@step-wise/module-tree'
import type { SkillId } from '@step-wise/module-tree-definition'

import { useIsAdmin } from 'api'
import { useTestContext } from 'ui/admin'

import { useIsCourseTeacher } from '../../course/components/CourseProvider.js'

type ExerciseRegistration = ExerciseCollection<undefined>[number]
type ExerciseProps = ComponentProps<ExerciseRegistration['component']>
type ExerciseModule = {
	exerciseComponent?: ComponentType<ExerciseProps & InputExerciseOptions>
	default?: ExerciseRegistration['component']
}

const exerciseModules = import.meta.glob<ExerciseModule>('/src/ui/eduContent/**/exercises/*.{js,tsx}')
const sharedFeedbackGroup = ['practice', 'shared', 'feedback'] as const

export function loadExerciseModule(skillId: SkillId, exerciseId: string) {
	const skill = getSkill(skillId)
	const path = `/src/ui/eduContent/${skill.groupPath.join('/')}/${skill.id}/exercises/${exerciseId}`
	return (exerciseModules[`${path}.tsx`] ?? exerciseModules[`${path}.js`])?.()
}

export type ExerciseCollectionKind = 'practice' | 'example' | 'all'
const getDefinitions = { practice: getExercises, example: getExamples, all: getAllExercises }

export async function loadExerciseRegistrations(skillId: SkillId, kind: ExerciseCollectionKind): Promise<ExerciseCollection<undefined>> {
	const definitions = getDefinitions[kind](skillId) ?? {}
	const registrations = await Promise.all(Object.entries(definitions).map(async ([exerciseId, definition]): Promise<ExerciseRegistration | undefined> => {
		const module = await loadExerciseModule(skillId, exerciseId)
		const Exercise = module?.exerciseComponent
		if (!Exercise) return undefined

		const component = function RegisteredExerciseComponent(props: ExerciseProps) {
			const isAdmin = useIsAdmin()
			const isCourseTeacher = useIsCourseTeacher()
			const testMode = useTestContext()
			return <TranslationGroup path={exerciseId}>
				<Exercise {...props} allowInsertSolution={isAdmin || isCourseTeacher || testMode} sharedFeedbackGroup={sharedFeedbackGroup} />
			</TranslationGroup>
		}

		return { exerciseId, definition, component }
	}))
	return registrations.filter(registration => registration !== undefined)
}
