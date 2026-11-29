import { type Theme, useMediaQuery } from '@mui/material'

import { NumericKeyboardKeyIcon, VirtualKeyboardGrid, VirtualKeyboardKey } from '@step-wise/input-components'

import type { EditingOptions } from './editing.ts'

const wideKeys = [...'1234567890', '-', ',', 'TenPower', 'ArrowLeft', 'ArrowRight', 'Backspace']
const narrowKeys = [...'12345', '-', 'TenPower', 'Backspace', ...'67890', ',', 'ArrowLeft', 'ArrowRight']
const compactKeys = [...'12345', ',', 'Backspace', ...'67890', 'ArrowLeft', 'ArrowRight']

export function PrecisionNumberKeyboard({ positive, allowPower, isKeyDisabled }: EditingOptions & { isKeyDisabled: (key: string) => boolean }) {
	// Determine what to show and how.
	const showMinus = !positive || allowPower
	const narrow = !useMediaQuery((theme: Theme) => theme.breakpoints.up('sm'))
	const compact = narrow && !showMinus
	const layout = compact ? compactKeys : narrow ? narrowKeys : wideKeys
	const keys = layout.filter(key => (showMinus || key !== '-') && (allowPower || key !== 'TenPower'))
	const columns = compact ? 7 : narrow ? 8 : keys.length

	// Render the keys. On narrow non-compact renderings without powers, the backspace button grows to two spots.
	return <VirtualKeyboardGrid columns={columns}>
		{keys.map(key => <VirtualKeyboardKey key={key} keyValue={key} disabled={isKeyDisabled(key)}
			style={narrow && !compact && !allowPower && key === 'Backspace' ? { gridColumn: '7 / span 2' } : undefined}>
			<NumericKeyboardKeyIcon keyValue={key} />
		</VirtualKeyboardKey>)}
	</VirtualKeyboardGrid>
}
