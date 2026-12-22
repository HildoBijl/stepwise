import { useId, useLayoutEffect, useRef } from 'react'
import { Box } from '@mui/material'

import { useElementMeasurement, useElementSize, useLastDefinedValue } from '@step-wise/react-utils'

import { scrollTargetAboveDock, useKeyboardViewport } from './keyboardViewport.ts'
import { useVirtualKeyboard } from './useVirtualKeyboard.ts'
import { VirtualKeyboardKeypad } from './VirtualKeyboardKeypad.tsx'
import { VirtualKeyboardTabBar } from './VirtualKeyboardTabBar.tsx'

export function VirtualKeyboardDock() {
	const keypadId = useId()
	const { anchor, isOpen, layout, tabs, activeTabId, panelProps, selectTab, setOpen } = useVirtualKeyboard()
	const viewport = useKeyboardViewport()
	const tabsRef = useRef<HTMLDivElement>(null)
	const keypadRef = useRef<HTMLDivElement>(null)
	const safeAreaRef = useRef<HTMLDivElement>(null)

	// Keep the keyboard displayed, even when not visible, for the transition animation.
	const visible = anchor !== undefined
	const displayed = useLastDefinedValue(visible ? { isOpen, layout, tabs, activeTabId } : undefined)
	const panelExpanded = displayed?.isOpen ?? false
	const tabHeight = useElementMeasurement(tabsRef, element => element.getBoundingClientRect().height) ?? 0
	const safeAreaHeight = useElementMeasurement(safeAreaRef, element => element.getBoundingClientRect().height) ?? 0
	const controlsHeight = Math.max(0, tabHeight - 1) + safeAreaHeight // The tab bar overlaps the keypad by one pixel.
	const keypadSize = useElementSize(keypadRef, { box: 'border-box' })
	const dockWidth = useElementMeasurement(panelProps.ref, element => element.clientWidth)
	const availableWidth = Math.min(dockWidth ?? Infinity, viewport?.width ?? Infinity)
	const availableHeight = viewport ? Math.max(0, viewport.height / 2 - controlsHeight) : Infinity
	const getScale = (width: number) => keypadSize?.width && keypadSize.height ? Math.min(1, width / keypadSize.width, availableHeight / keypadSize.height) : 1
	const scale = getScale(availableWidth)
	const keypadHeight = (keypadSize?.height ?? 0) * scale
	const height = controlsHeight + (panelExpanded ? keypadHeight : 0)
	const spacerHeight = controlsHeight + (panelExpanded ? (keypadSize?.height ?? 0) * getScale(viewport?.widthWithoutScrollbar ?? availableWidth) : 0)

	// Use the expanded height so the opening animation does not repeatedly scroll the page.
	useLayoutEffect(() => {
		if (!anchor || !isOpen || !viewport) return
		scrollTargetAboveDock(anchor, viewport.top + viewport.height - height, viewport.top)
	}, [anchor, isOpen, activeTabId, viewport, height])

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
				bottom: viewport?.bottom ?? 0,
				zIndex: theme.zIndex.appBar,
				pointerEvents: 'none',
				userSelect: 'none',
				transform: visible ? 'translateY(0)' : 'translateY(100%)',
				filter: `drop-shadow(0 -3px 4px ${visible ? 'rgb(0 0 0 / 18%)' : 'transparent'})`,
				transition: theme.transitions.create(['transform', 'filter']),
				'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
			})}>
			<VirtualKeyboardTabBar ref={tabsRef} keypadId={keypadId} expanded={panelExpanded} tabs={displayed?.tabs} activeTabId={displayed?.activeTabId} onSelectTab={selectTab} onToggle={() => setOpen(!isOpen)} />

			<VirtualKeyboardKeypad id={keypadId} expanded={panelExpanded} interactive={isOpen} contentRef={keypadRef} height={keypadHeight}
				scale={scale}>
				{displayed?.layout}
			</VirtualKeyboardKeypad>

			<Box ref={safeAreaRef} aria-hidden="true" sx={{ height: 'env(safe-area-inset-bottom, 0px)', bgcolor: panelExpanded ? 'primary.main' : undefined }} />
		</Box>

		<Box aria-hidden="true" sx={theme => ({
			height: visible ? `${spacerHeight}px` : 0,
			transition: visible ? undefined : theme.transitions.create('height'),
			'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
		})} />
	</>
}
