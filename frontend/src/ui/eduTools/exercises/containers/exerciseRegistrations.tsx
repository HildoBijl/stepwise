import type { ComponentProps } from 'react'

import { type ExerciseCollection, ExerciseOptionsProvider } from '@step-wise/exercise-manager'
import { getAllExercises, getExamples, getExercises } from '@step-wise/exercises'
import { TranslationGroup } from '@step-wise/i18n'
import { getSkill } from '@step-wise/module-tree'
import type { SkillId } from '@step-wise/module-tree-definition'

import { useIsAdmin } from 'api'
import { useTestContext } from 'ui/admin'

import { useIsCourseTeacher } from '../../course/components/CourseProvider.js'

type ExerciseRegistration = ExerciseCollection<undefined>[number]
type ExerciseProps = ComponentProps<ExerciseRegistration['component']>
type ExerciseModule = {
	exerciseComponent: ExerciseRegistration['component']
}

const exerciseModules = import.meta.glob<ExerciseModule>('/src/ui/modules/content/**/exercises/*.tsx')

export function loadExerciseModule(skillId: SkillId, exerciseId: string) {
	const skill = getSkill(skillId)
	const path = `/src/ui/modules/content/${skill.groupPath.join('/')}/${skill.id}/exercises/${exerciseId}`
	return exerciseModules[`${path}.tsx`]?.()
}

export type ExerciseCollectionKind = 'practice' | 'example' | 'all'
const getDefinitions = { practice: getExercises, example: getExamples, all: getAllExercises }

export async function loadExerciseRegistrations(skillId: SkillId, kind: ExerciseCollectionKind): Promise<ExerciseCollection<undefined>> {
	const definitions = getDefinitions[kind](skillId) ?? {}
	return Promise.all(Object.entries(definitions).map(async ([exerciseId, definition]): Promise<ExerciseRegistration> => {
		const module = await loadExerciseModule(skillId, exerciseId)
		const Exercise = module?.exerciseComponent
		if (!Exercise) throw new Error(`Missing frontend exercise component for "${skillId}/${exerciseId}".`)

		const component = function RegisteredExerciseComponent(props: ExerciseProps) {
			const isAdmin = useIsAdmin()
			const isCourseTeacher = useIsCourseTeacher()
			const testMode = useTestContext()
			return <ExerciseOptionsProvider teacherMode={isAdmin || isCourseTeacher || testMode} strictChecks={import.meta.env.DEV}>
				<TranslationGroup path={exerciseId}>
					<Exercise {...props} />
				</TranslationGroup>
			</ExerciseOptionsProvider>
		}

		return { exerciseId, definition, component }
	}))
}
