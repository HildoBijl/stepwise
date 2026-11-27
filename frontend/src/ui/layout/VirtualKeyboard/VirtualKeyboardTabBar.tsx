import { Keyboard } from '@mui/icons-material'
import { type Theme, Container } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import type { VirtualKeyboardTab as KeyboardLayoutTab } from '@step-wise/input-components'

import { Arrow } from 'ui/components'

import { VirtualKeyboardTab } from './VirtualKeyboardTab.tsx'

type VirtualKeyboardTabBarProps = {
	keypadId: string
	expanded: boolean
	tabs: readonly KeyboardLayoutTab[] | undefined
	activeTabId: string | undefined
	onSelectTab: (id: string) => void
	onToggle: () => void
}

// The tab bar for the in-app keyboard.
export function VirtualKeyboardTabBar({ keypadId, expanded, tabs, activeTabId, onSelectTab, onToggle }: VirtualKeyboardTabBarProps) {
	const label = useTextTranslation({ folder: ['inputs'], catalog: 'keyboard', group: [], id: 'toggle', source: 'Keyboard', allowMissingProvider: true })

	return <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'flex-end', position: 'relative', zIndex: 1, mb: '-1px' }}>
		{/* Individual icons per keyboard type. */}
		{tabs && tabs.length > 1 && tabs.map(tab => <VirtualKeyboardTab key={tab.id} label={tab.label} controls={keypadId} active={expanded && tab.id === activeTabId} onClick={() => onSelectTab(tab.id)}>
			{tab.icon}
		</VirtualKeyboardTab>)}

		{/* Final open/close tab. */}
		<VirtualKeyboardTab label={label} controls={keypadId} active={expanded} onClick={onToggle}>
			<Keyboard />
			<Arrow sx={(theme: Theme) => ({
				transform: `translateX(2px) rotate(${expanded ? 90 : -90}deg)`,
				transition: theme.transitions.create('transform'),
				'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
			})} />
		</VirtualKeyboardTab>
	</Container>
}
