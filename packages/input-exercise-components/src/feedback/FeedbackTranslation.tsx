import { type TranslationGroupPathInput, type TranslationProps, Translation, useTranslationScope } from '@step-wise/i18n'

import { useInputExerciseData } from '../inputExercise/index.ts'

type FeedbackTranslationProps = {
	id: string
	children: TranslationProps['children']
	shared?: boolean
	group?: TranslationGroupPathInput
}

// Component that puts the translations of exercise feedback in the right place.
export function FeedbackTranslation({ id, children, shared = false, group = [] }: FeedbackTranslationProps) {
	// Determine the translation scope.
	const { translationScope, sharedFeedbackGroup } = useInputExerciseData()
	const currentScope = useTranslationScope()
	const scope = translationScope ?? currentScope

	// Determine the exact group to place it in.
	const baseGroup = shared ? sharedFeedbackGroup ?? ['feedback'] : [...scope.group, 'feedback']
	const feedbackGroup = [...baseGroup, ...(typeof group === 'string' ? [group] : group)]

	// If the scope is properly defined, use it. If not, render a settingless Translation component, which may be ignored (if no i18nProvider is present) or throw a configuration error (if one is present).
	return scope.catalog
		? <Translation folder={scope.folder} catalog={scope.catalog} group={feedbackGroup} id={id} allowMissingProvider>{children}</Translation>
		: <Translation group={feedbackGroup} id={id} allowMissingProvider>{children}</Translation>
}
