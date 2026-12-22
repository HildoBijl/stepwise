import type { PropsWithChildren } from 'react'

import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'

import { useKeyboardOpenPreference } from './useKeyboardOpenPreference.ts'

export function PageVirtualKeyboard({ children }: PropsWithChildren) {
	const [open, setOpen] = useKeyboardOpenPreference()
	return <VirtualKeyboardProvider open={open} onOpenChange={setOpen}>
		{children}
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>
}
