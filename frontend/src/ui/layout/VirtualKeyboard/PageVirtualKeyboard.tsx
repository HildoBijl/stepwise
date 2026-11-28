import type { PropsWithChildren } from 'react'

import { useTextTranslation } from '@step-wise/i18n'
import { VirtualKeyboardProvider, defaultKeyboardKeyLabels } from '@step-wise/input-components'

import { useKeyboardOpenPreference } from './useKeyboardOpenPreference.ts'
import { VirtualKeyboardDock } from './VirtualKeyboardDock.tsx'

export function PageVirtualKeyboard({ children }: PropsWithChildren) {
	const [open, setOpen] = useKeyboardOpenPreference()
	const keyLabels = {
		'-': useKeyLabel('minusKey', '-'),
		',': useKeyLabel('decimalKey', ','),
		TenPower: useKeyLabel('tenPowerKey', 'TenPower'),
		ArrowLeft: useKeyLabel('leftKey', 'ArrowLeft'),
		ArrowRight: useKeyLabel('rightKey', 'ArrowRight'),
		Backspace: useKeyLabel('backspaceKey', 'Backspace'),
	}

	return <VirtualKeyboardProvider open={open} onOpenChange={setOpen} keyLabels={keyLabels}>
		{children}
		<VirtualKeyboardDock />
	</VirtualKeyboardProvider>
}

function useKeyLabel(id: string, key: keyof typeof defaultKeyboardKeyLabels): string {
	return useTextTranslation({ folder: ['inputs'], catalog: 'keyboard', group: [], id, source: defaultKeyboardKeyLabels[key], allowMissingProvider: true })
}
