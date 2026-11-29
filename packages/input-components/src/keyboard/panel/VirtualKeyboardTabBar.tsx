import { Keyboard } from '@mui/icons-material'
import { type Theme, Container, SvgIcon } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'

import type { VirtualKeyboardTab as KeyboardLayoutTab } from '../target/types.ts'

import { keyboardMessages } from './keyLabels.ts'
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
	const label = useTextTranslation({ ...keyboardMessages, id: 'toggle', source: 'Keyboard' })

	return <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'flex-end', position: 'relative', zIndex: 1, mb: '-1px' }}>
		{/* Individual icons per keyboard type. */}
		{tabs && tabs.length > 1 && tabs.map(tab => <VirtualKeyboardTab key={tab.id} label={tab.label} controls={keypadId} active={expanded && tab.id === activeTabId} onClick={() => onSelectTab(tab.id)}>
			{tab.icon}
		</VirtualKeyboardTab>)}

		{/* Final open/close tab. */}
		<VirtualKeyboardTab label={label} controls={keypadId} active={expanded} onClick={onToggle}>
			<Keyboard />
			<SvgIcon sx={(theme: Theme) => ({
				transform: `translateX(2px) rotate(${expanded ? 90 : -90}deg)`,
				transition: theme.transitions.create('transform'),
				'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
			})}>
				<path d="M9 18 l6 -6 -6 -6 v12z" />
			</SvgIcon>
		</VirtualKeyboardTab>
	</Container>
}
