import type { ComponentType } from 'react'
import { MockedProvider } from '@apollo/client/testing/react'
import { ThemeProvider } from '@mui/material/styles'
import { render } from '@testing-library/react'
import ResizeObserver from 'resize-observer-polyfill'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { I18nProvider, TranslationGroup } from '@step-wise/i18n'
import { moduleTree } from '@step-wise/module-tree'

import { CURRENT_USER_QUERY } from 'api/user/queries'
import { loadSkillPages } from 'ui/eduTools/skills/SkillPage'
import { ModuleTranslationScope } from 'ui/eduTools/skills/components'
import { RoutesContext } from 'ui/routingTools'
import theme from 'ui/theme'

window.ResizeObserver = ResizeObserver

const apolloMocks = [{ request: { query: CURRENT_USER_QUERY }, result: { data: { me: null } }, maxUsageCount: Infinity }]
const paths = {
	skill: ({ skillId }: { skillId: string }) => `/skills/${skillId}`,
	skillTab: ({ skillId, tab }: { skillId: string, tab: string }) => `/skills/${skillId}/${tab}`,
}

describe('Skill content pages', () => {
	it.each(Object.values(moduleTree))('loads and renders $id', async skill => {
		const pages = await loadSkillPages(skill.id) as Record<string, ComponentType>
		for (const name of ['Meta', 'Theory', 'References', 'Formulas', 'Background', 'Summary', 'Video']) {
			const Page = pages[name]
			if (!Page) continue
			const { container, unmount } = render(<MockedProvider mocks={apolloMocks}>
				<MemoryRouter>
					<RoutesContext.Provider value={{ paths }}>
						<I18nProvider locale="en" sourceLocale="en">
							<ThemeProvider theme={theme}>
								<ModuleTranslationScope moduleId={skill.id}>
									<TranslationGroup path={name.toLowerCase()}><Page /></TranslationGroup>
								</ModuleTranslationScope>
							</ThemeProvider>
						</I18nProvider>
					</RoutesContext.Provider>
				</MemoryRouter>
			</MockedProvider>)
			try {
				expect(container.firstChild).not.toBeNull()
			} finally {
				unmount()
			}
		}
	})
})
