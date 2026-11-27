import { Box } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { VirtualKeyboardKey } from '@step-wise/input-components'

import { IntegerKeyIcon } from './IntegerKeyIcon.tsx'

export function IntegerKeyboard({ isKeyDisabled }: { isKeyDisabled: (key: string) => boolean }) {
	const minus = useKeyboardKeyLabel('minusKey', 'Toggle minus sign')
	const left = useKeyboardKeyLabel('leftKey', 'Move caret left')
	const right = useKeyboardKeyLabel('rightKey', 'Move caret right')
	const backspace = useKeyboardKeyLabel('backspaceKey', 'Backspace')

	const keys = [
		...Array.from('1234567890', digit => ({ value: digit, label: digit })),
		{ value: '-', label: minus },
		{ value: 'ArrowLeft', label: left },
		{ value: 'ArrowRight', label: right },
		{ value: 'Backspace', label: backspace },
	]
	return <Box sx={{
		display: 'grid',
		gridTemplateColumns: { xs: 'repeat(7, minmax(0, 1fr))', sm: 'repeat(14, minmax(0, 1fr))' },
		gap: 1,
	}}>
		{keys.map(({ value, label }) => <VirtualKeyboardKey key={value} keyValue={value} aria-label={label} disabled={isKeyDisabled(value)}>
			<IntegerKeyIcon keyValue={value} />
		</VirtualKeyboardKey>)}
	</Box>
}

function useKeyboardKeyLabel(id: string, source: string): string {
	return useTextTranslation({ folder: ['inputs'], catalog: 'keyboard', group: [], id, source, allowMissingProvider: true })
}
