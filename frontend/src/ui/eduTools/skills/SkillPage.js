import React, { useState, useRef, useEffect, useMemo } from 'react'

import { lowerFirst, mapValues } from '@step-wise/js-utils'
import { moduleTree } from '@step-wise/module-tree'
import { hasExercises, hasExamples } from '@step-wise/exercises'
import { useTextTranslation } from '@step-wise/i18n'
import { LoadingIndicator } from '@step-wise/react-components'

import { TabPages, tabData } from 'ui/routingTools'

import { ExamplePage, ExercisePage, ExercisePageForUser } from '../exercises'

import { ModuleTranslationScope } from './components'
import { useSkillId } from './util'
import { MetaWrapper } from './MetaWrapper'

const skillPageModules = import.meta.glob('/src/ui/modules/content/**/index.ts')

export function loadSkillPages(skillId) {
	const { groupPath } = moduleTree[skillId]
	const loadPages = skillPageModules[`/src/ui/modules/content/${groupPath.join('/')}/${skillId}/index.ts`]
	return loadPages ? loadPages() : Promise.reject(new Error(`No skill page module found for skill "${skillId}".`))
}

export function SkillPage() {
	const skillId = useSkillId()
	return <SkillPageForSkill skillId={skillId} />
}

export function SkillPageForSkill({ skillId, freePracticeMode = false, onNewExercise }) {
	const loadingSkillPages = useTextTranslation({ folder: ['eduTools', 'pages'], catalog: 'skillPage', group: ['loadingNotes'], id: 'loadingSkillPages', source: 'Loading skill pages' })
	const [loadedForSkillId, setLoadedForSkillId] = useState()
	const Pages = useRef(null)

	// Whenever the skill ID changes, reload the skill pages.
	const reload = () => {
		const { groupPath } = moduleTree[skillId]
		setLoadedForSkillId(undefined)
		loadSkillPages(skillId).then(pages => {
			if (pages === null)
				throw new Error(`Invalid skill path: tried to find skill pages at "skills/contents/${groupPath}/${skillId}" but no files were found there. Could not render skill pages.`)
			Pages.current = pages
			setLoadedForSkillId(skillId)
		}).catch((error) => { // Probably an empty skill that simply couldn't be loaded.
			console.warn(`Could not find contents for skill "${skillId}". This skill appears to have not been developed yet.`)
			Pages.current = {}
			setLoadedForSkillId(skillId)
		})
	}
	useEffect(reload, [Pages, setLoadedForSkillId, skillId])

	// When pages have been loaded, assemble them.
	const loadedPages = Pages.current
	let pages = useMemo(() => {
		// On a non-loaded skill, show the meta page. (Probably not needed, since this case is already caught below.)
		if (!loadedForSkillId || loadedForSkillId !== skillId)
			return { meta: <MetaWrapper skillId={skillId} empty={true} /> }

		// Assemble the pages, starting with the examples and exercises if present.
		const pages = {}
		if (hasExamples(skillId))
			pages.example = <ExamplePage skillId={skillId} />
		if (hasExercises(skillId)) {
			const PageComponent = freePracticeMode ? ExercisePageForUser : ExercisePage
			pages.practice = <PageComponent skillId={skillId} onNewExercise={onNewExercise} />
		}

		// Add in other pages that may have loaded.
		if (loadedPages) {
			Object.keys(loadedPages).filter(key => !!tabData[lowerFirst(key)]).forEach(key => {
				const Component = loadedPages[key]
				pages[lowerFirst(key)] = <Component />
			})
		}

		// Add in a wrapper for the Meta page, which adds in useful warning/info blocks when needed.
		const numPages = Object.values(pages).length
		if (numPages === 0) // No pages at all: show a Meta page.
			pages.meta = <MetaWrapper skillId={skillId} empty={true} />
		else if (numPages === 1 && pages.meta) // Only the Meta page.
			pages.meta = <MetaWrapper skillId={skillId} empty={true}>{pages.meta}</MetaWrapper>
		else // Has a page, probably either Theory or Exercises.
			pages.meta = <MetaWrapper skillId={skillId}>{pages.meta}</MetaWrapper>
		return pages
	}, [loadedForSkillId, skillId, loadedPages, freePracticeMode, onNewExercise])

	// Upon loading, show a loading note.
	if (!loadedForSkillId)
		return <LoadingIndicator message={loadingSkillPages} />

	// When we need to filter tabs, like in the free practice mode, then do so.
	const freePracticeModeTabs = ['practice', 'formulas', 'references']
	const pagesFiltered = freePracticeMode ? mapValues(pages, (page, tab) => freePracticeModeTabs.includes(tab) ? page : undefined) : pages

	// Render the pages. Use a key to force a reload on a new skillId.
	return <ModuleTranslationScope moduleId={skillId}>
		<TabPages key={skillId} pages={pagesFiltered} initialPage="practice" />
	</ModuleTranslationScope>
}
