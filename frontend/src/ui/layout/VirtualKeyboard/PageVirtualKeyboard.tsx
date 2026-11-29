import type { PropsWithChildren } from 'react'
import { GlobalStyles } from '@mui/material'

import { VirtualKeyboardDock, VirtualKeyboardProvider } from '@step-wise/input-components'

import { useKeyboardOpenPreference } from './useKeyboardOpenPreference.ts'

export function PageVirtualKeyboard({ children }: PropsWithChildren) {
	const [open, setOpen] = useKeyboardOpenPreference()
	return <VirtualKeyboardProvider open={open} onOpenChange={setOpen}>
		{/* Keep the dock width stable when its spacer makes the page scrollable. */}
		<GlobalStyles styles={{ html: { scrollbarGutter: 'stable' } }} />
		{children}
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>
}
