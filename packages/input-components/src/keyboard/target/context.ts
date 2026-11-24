import { createContext } from 'react'

import type { VirtualKeyboardTargetOptions } from './types.ts'

// The keyboard target represents a focusable input that can activate the virtual keyboard.
export type KeyboardTarget = Omit<VirtualKeyboardTargetOptions, 'disabled'> & {
	id: string // A unique identifier for the keyboard target, used to distinguish it from other targets.
	anchor: HTMLElement // The HTML element that serves as the anchor for the virtual keyboard: typically the input element that receives focus.
}

// The actions that can be performed on a keyboard target, such as activating, updating, and deactivating it.
export type KeyboardTargetActions = {
	activate: (target: KeyboardTarget) => void
	update: (id: string, options: Omit<VirtualKeyboardTargetOptions, 'disabled'>) => void
	deactivate: (id: string) => void
	containsPanelTarget: (target: EventTarget | null) => boolean
}

export const KeyboardTargetContext = createContext<KeyboardTargetActions | undefined>(undefined)
