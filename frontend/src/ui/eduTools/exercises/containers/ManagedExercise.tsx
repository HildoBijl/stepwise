import { type ReactNode, useEffect, useState } from 'react'
import { Alert, Button } from '@mui/material'

import { type ExerciseCollection, type ExerciseUnavailable, LocalExerciseSession } from '@step-wise/exercise-manager'
import { Translation, TranslationGroup, useTextTranslation } from '@step-wise/i18n'
import { processStepExerciseExampleAction } from '@step-wise/input-exercise-components'
import type { SkillId } from '@step-wise/module-tree-definition'

import { ErrorBoundary, ErrorNote, LoadingNote } from 'ui/components'
import { PageVirtualKeyboard } from 'ui/layout/VirtualKeyboard/PageVirtualKeyboard'

import { ModuleTranslationScope } from '../../skills/components'

import { type ExerciseCollectionKind, loadExerciseRegistrations } from './exerciseRegistrations.tsx'

const notes = { folder: ['eduTools', 'pages'], catalog: 'skillPage', group: ['loadingNotes'] } as const

export function ManagedExercise({ skillId, kind, children }: {
	skillId: SkillId
	kind: ExerciseCollectionKind
	children: (exercises: ExerciseCollection<undefined>) => ReactNode
}) {
	return <RegisteredExercise key={JSON.stringify([skillId, kind])} {...{ skillId, kind, children }} />
}

function RegisteredExercise({ skillId, kind, children }: Parameters<typeof ManagedExercise>[0]) {
	const loading = useTextTranslation({ ...notes, id: 'loadingExerciseComponent', source: 'Loading exercise component...' })
	const crashed = useTextTranslation({ ...notes, id: 'exerciseCrashed', source: 'Oops ... the exercise crashed.' })
	const [result, setResult] = useState<{ exercises: ExerciseCollection<undefined> } | { error: unknown }>()
	useEffect(() => {
		let active = true
		void loadExerciseRegistrations(skillId, kind).then(
			exercises => { if (active) setResult({ exercises }) },
			error => { if (active) setResult({ error }) },
		)
		return () => { active = false }
	}, [skillId, kind])

	if (!result) return <LoadingNote text={loading} />
	if ('error' in result) return <ErrorNote error={result.error} />
	if (result.exercises.length === 0) return <ExerciseUnavailableNote />
	return <ErrorBoundary text={crashed}>
		<ModuleTranslationScope moduleId={skillId}>
			<TranslationGroup path="practice">
				<PageVirtualKeyboard>{children(result.exercises)}</PageVirtualKeyboard>
			</TranslationGroup>
		</ModuleTranslationScope>
	</ErrorBoundary>
}

export function LocalExercisePage({ skillId, mode, exerciseId }: { skillId: SkillId, mode: 'practice' | 'example' | 'demo', exerciseId?: string }) {
	return <ManagedExercise skillId={skillId} kind={mode === 'demo' ? 'all' : mode}>
		{exercises => <LocalExerciseSession
			exercises={exercises}
			context={undefined}
			mode={mode}
			processExampleAction={input => processStepExerciseExampleAction(input, exercises)}
			{...(exerciseId !== undefined && { exerciseId })}
			fallback={<GeneratingExercise />}
			renderUnavailable={renderExerciseUnavailable}
			renderStartError={renderExerciseStartError}
		/>}
	</ManagedExercise>
}

export function GeneratingExercise() {
	const text = useTextTranslation({ ...notes, id: 'generatingNewExercise', source: 'Generating new exercise...' })
	return <LoadingNote text={text} />
}

export function ExerciseDataLoading() {
	const text = useTextTranslation({ ...notes, id: 'loadingExerciseData', source: 'Loading exercise data...' })
	return <LoadingNote text={text} />
}

function ExerciseUnavailableNote() {
	return <Alert severity="info">
		<Translation {...notes} id="exerciseUnavailable">This exercise is currently unavailable.</Translation>
	</Alert>
}

export function renderExerciseUnavailable(_reason?: ExerciseUnavailable) {
	return <ExerciseUnavailableNote />
}

export function renderExerciseStartError(error: Error, retry: () => Promise<boolean>) {
	return <>
		<ErrorNote error={error} />
		<Button onClick={() => void retry()}>
			<Translation {...notes} id="retryExercise">Try again</Translation>
		</Button>
	</>
}
