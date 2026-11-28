import { type FocusEventHandler, type ReactNode, type RefObject, createContext, useContext } from 'react'

import type { VirtualKeyboardTab } from '../target/types.ts'

import type { KeyboardKeyLabels } from './keyLabels.ts'

export type VirtualKeyboard = {
	anchor: HTMLElement | undefined
	layout: ReactNode
	tabs: readonly VirtualKeyboardTab[] | undefined
	activeTabId: string | undefined
	selectTab: (id: string) => void
	isOpen: boolean
	setOpen: (open: boolean) => void
	pressKey: (key: string) => void
	keyLabels?: KeyboardKeyLabels
	panelProps: {
		ref: RefObject<HTMLDivElement | null>
		onBlur: FocusEventHandler<HTMLDivElement>
	}
}

export const VirtualKeyboardContext = createContext<VirtualKeyboard | undefined>(undefined)

export function useVirtualKeyboard(): VirtualKeyboard {
	const keyboard = useContext(VirtualKeyboardContext)
	if (!keyboard) throw new Error('useVirtualKeyboard must be used within a VirtualKeyboardProvider.')
	return keyboard
}
