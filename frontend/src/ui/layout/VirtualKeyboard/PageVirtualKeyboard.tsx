import type { PropsWithChildren } from 'react'

import { VirtualKeyboardProvider } from '@step-wise/input-components'

import { useKeyboardOpenPreference } from './useKeyboardOpenPreference.ts'
import { VirtualKeyboardDock } from './VirtualKeyboardDock.tsx'

export function PageVirtualKeyboard({ children }: PropsWithChildren) {
	const [open, setOpen] = useKeyboardOpenPreference()

	return <VirtualKeyboardProvider open={open} onOpenChange={setOpen}>
		{children}
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>
}
