import type { Ref } from 'react'
import { Keyboard } from '@mui/icons-material'
import { type Theme, Box, Container, SvgIcon } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'

import type { VirtualKeyboardTab as KeyboardLayoutTab } from '../target/types.ts'

import { keyboardMessages } from './keyLabels.ts'
import { VirtualKeyboardTab } from './VirtualKeyboardTab.tsx'

type VirtualKeyboardTabBarProps = {
	ref: Ref<HTMLDivElement>
	keypadId: string
	expanded: boolean
	tabs: readonly KeyboardLayoutTab[] | undefined
	activeTabId: string | undefined
	onSelectTab: (id: string) => void
	onToggle: () => void
}

// The tab bar for the in-app keyboard.
export function VirtualKeyboardTabBar({ ref, keypadId, expanded, tabs, activeTabId, onSelectTab, onToggle }: VirtualKeyboardTabBarProps) {
	const label = useTextTranslation({ ...keyboardMessages, id: 'toggle', source: 'Keyboard' })
	const layoutTabs = tabs && tabs.length > 1 ? tabs : []

	return <Container ref={ref} maxWidth="lg" sx={{ display: 'flex', justifyContent: 'flex-end', position: 'relative', zIndex: 1, mb: '-1px' }}>
		{/* Individual icons per keyboard type. */}
		{layoutTabs.map(tab => <VirtualKeyboardTab key={tab.id} label={tab.label} controls={keypadId} active={expanded && tab.id === activeTabId} onClick={() => onSelectTab(tab.id)}>
			<Box component="span" sx={{ fontSize: '1.25em', lineHeight: 1, px: '0.375rem', transform: 'translateY(1px)' }}>{tab.icon}</Box>
		</VirtualKeyboardTab>)}

		{/* Final open/close tab. */}
		<VirtualKeyboardTab label={label} controls={keypadId} active={expanded} highlighted={expanded && layoutTabs.length === 0} onClick={onToggle}>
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
