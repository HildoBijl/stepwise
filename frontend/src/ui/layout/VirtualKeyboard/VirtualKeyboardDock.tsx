import { useId } from 'react'
import { Box } from '@mui/material'

import { useElementSize, useLastDefinedValue } from '@step-wise/react-utils'
import { useVirtualKeyboard } from '@step-wise/input-components'

import { VirtualKeyboardKeypad } from './VirtualKeyboardKeypad.tsx'
import { VirtualKeyboardTabBar } from './VirtualKeyboardTabBar.tsx'

export function VirtualKeyboardDock() {
	const keypadId = useId()
	const { anchor, isOpen, layout, tabs, activeTabId, panelProps, selectTab, setOpen } = useVirtualKeyboard()
	
	// Keep the keyboard displayed, even when not visible, for the transition animation.
	const visible = anchor !== undefined
	const displayed = useLastDefinedValue(visible ? { isOpen, layout, tabs, activeTabId } : undefined)
	const panelExpanded = displayed?.isOpen ?? false
	const height = useElementSize(panelProps.ref, { box: 'border-box' })?.height ?? 0
	
	// Render the dock with its tab-bar, its keypad, and the fillers needed to properly display the keyboard.
	return <>
		<Box
			{...panelProps}
			inert={!visible}
			aria-hidden={!visible || undefined}
			onMouseDownCapture={event => { if (event.button === 0) event.preventDefault() }}
			sx={theme => ({
				position: 'fixed',
				insetInline: 0,
				bottom: 0,
				zIndex: theme.zIndex.appBar,
				pointerEvents: 'none',
				userSelect: 'none',
				transform: visible ? 'translateY(0)' : 'translateY(100%)',
				transition: theme.transitions.create('transform'),
				'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
			})}>
			<VirtualKeyboardTabBar keypadId={keypadId} expanded={panelExpanded} tabs={displayed?.tabs} activeTabId={displayed?.activeTabId} onSelectTab={selectTab} onToggle={() => setOpen(!isOpen)} />

			<VirtualKeyboardKeypad id={keypadId} expanded={panelExpanded} interactive={isOpen}>
				{displayed?.layout}
			</VirtualKeyboardKeypad>

			<Box aria-hidden="true" sx={{ height: 'env(safe-area-inset-bottom, 0px)', bgcolor: panelExpanded ? 'primary.main' : undefined }} />
		</Box>

		<Box aria-hidden="true" sx={theme => ({
			height: visible ? `${height}px` : 0,
			transition: visible ? undefined : theme.transitions.create('height'),
			'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
		})} />
	</>
}
