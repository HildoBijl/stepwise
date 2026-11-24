import { type FocusEventHandler, type ReactNode, type RefObject, createContext, useContext } from 'react'

export type VirtualKeyboard = {
	anchor: HTMLElement | undefined
	layout: ReactNode
	isOpen: boolean
	setOpen: (open: boolean) => void
	pressKey: (key: string) => void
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
