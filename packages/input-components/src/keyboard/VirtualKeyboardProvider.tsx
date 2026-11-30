import { type FocusEvent, type PropsWithChildren, useCallback, useMemo, useRef, useState } from 'react'

import { type KeyboardTarget, type KeyboardTargetActions, KeyboardTargetContext } from './target/context.ts'
import { type KeyboardKeyLabels, useKeyboardKeyLabels } from './panel/keyLabels.ts'
import { type VirtualKeyboard, VirtualKeyboardContext } from './panel/useVirtualKeyboard.ts'
import { containsFocusTarget } from './containsFocusTarget.ts'

type VirtualKeyboardProviderProps = PropsWithChildren<{
	defaultOpen?: boolean
	open?: boolean
	onOpenChange?: (open: boolean) => void
	keyLabels?: KeyboardKeyLabels
}>

export function VirtualKeyboardProvider({ children, defaultOpen = false, open, onOpenChange, keyLabels }: VirtualKeyboardProviderProps) {
	// Set up storage for the current virtual keyboard target.
	const [target, setTarget] = useState<KeyboardTarget>()
	const [selection, setSelection] = useState<{ targetId: string, tabId: string }>()
	const panelRef = useRef<HTMLDivElement>(null)
	const resolvedKeyLabels = useKeyboardKeyLabels(keyLabels)

	// Track whether the virtual keyboard panel is open.
	const [openPreference, setOpenPreference] = useState(defaultOpen)
	const isOpen = (open ?? openPreference) && target !== undefined
	const tabs = target?.tabs
	const activeTab = (selection?.targetId === target?.id ? tabs?.find(tab => tab.id === selection?.tabId) : undefined) ?? tabs?.[0]

	// Set up the actions that can be performed on a keyboard target, such as activating, updating, and deactivating it.
	const actions = useMemo<KeyboardTargetActions>(() => ({
		activate: setTarget,
		update: (id, options) => setTarget(current => {
			if (current?.id !== id) return current
			if (current.layout === options.layout && current.tabs === options.tabs && current.onKeyPress === options.onKeyPress) return current
			return { ...current, ...options }
		}),
		deactivate: id => setTarget(current => current?.id === id ? undefined : current),
		containsPanelTarget: relatedTarget => containsFocusTarget(panelRef.current, relatedTarget),
	}), [])

	// When the virtual keyboard panel loses focus, deactivate the current keyboard target.
	const onPanelBlur = useCallback((event: FocusEvent<HTMLDivElement>) => {
		const { currentTarget, relatedTarget } = event
		if (containsFocusTarget(currentTarget, relatedTarget) || !target || containsFocusTarget(target.anchor, relatedTarget)) return
		actions.deactivate(target.id)
		target.onFocusLeave?.()
	}, [actions, target])

	// Open or close the virtual keyboard panel, and if closing, return focus to the target element if it is still focused.
	const setOpen = useCallback((nextOpen: boolean) => {
		if (!nextOpen && target && containsFocusTarget(panelRef.current, target.anchor.ownerDocument.activeElement)) target.anchor.focus({ preventScroll: true })
		if (open === undefined) setOpenPreference(nextOpen)
		onOpenChange?.(nextOpen)
	}, [open, onOpenChange, target])

	// Set up the virtual keyboard context, which provides the current keyboard target and methods to open/close the virtual keyboard panel and press keys.
	const keyboard = useMemo<VirtualKeyboard>(() => ({
		anchor: target?.anchor,
		layout: activeTab ? activeTab.layout : target?.layout,
		tabs,
		activeTabId: activeTab?.id,
		selectTab: tabId => {
			if (!target || !tabs?.some(tab => tab.id === tabId)) return
			setSelection({ targetId: target.id, tabId })
			if (!isOpen) setOpen(true)
		},
		isOpen,
		setOpen,
		pressKey: key => {
			if (isOpen) target.onKeyPress(key)
		},
		keyLabels: resolvedKeyLabels,
		panelProps: { ref: panelRef, onBlur: onPanelBlur },
	}), [activeTab, isOpen, resolvedKeyLabels, onPanelBlur, setOpen, tabs, target])

	// Return the provider components that wrap the children, providing the keyboard target and virtual keyboard contexts.
	return <KeyboardTargetContext value={actions}>
		<VirtualKeyboardContext value={keyboard}>
			{children}
		</VirtualKeyboardContext>
	</KeyboardTargetContext>
}
