import { useMediaQuery, useTheme } from '@mui/material'

import { NumericKeyboardKeyIcon, VirtualKeyboardGrid, VirtualKeyboardKey } from '@step-wise/input-components'

const wideKeys = [...'1234567890', '-', 'ArrowLeft', 'ArrowRight', 'Backspace']
const narrowKeys = [...'12345', '-', 'Backspace', ...'67890', 'ArrowLeft', 'ArrowRight']

export function IntegerKeyboard({ isKeyDisabled }: { isKeyDisabled: (key: string) => boolean }) {
	const theme = useTheme()
	const narrow = !useMediaQuery(theme.breakpoints.up('sm'))
	const keys = narrow ? narrowKeys : wideKeys
	const columns = narrow ? 7 : keys.length

	return <VirtualKeyboardGrid columns={columns}>
		{keys.map(value => <VirtualKeyboardKey key={value} keyValue={value} disabled={isKeyDisabled(value)}>
			<NumericKeyboardKeyIcon keyValue={value} />
		</VirtualKeyboardKey>)}
	</VirtualKeyboardGrid>
}
