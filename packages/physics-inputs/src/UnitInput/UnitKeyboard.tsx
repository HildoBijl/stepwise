import { Box, useMediaQuery, useTheme } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { KeyboardTextKeyIcon, NumericKeyboardKeyIcon, TextKeyboard, VirtualKeyboardGrid, VirtualKeyboardKey } from '@step-wise/input-components'

import { unitMessages } from './fieldDefinition.tsx'

// Set up a keyboard with the numbers above it.
const prefixRows = [['da', 'h', 'k', 'M', 'G', 'T', 'P', 'E'], ['d', 'c', 'm', 'μ', 'n', 'p', 'f', 'a']]
const numberRow = [...'1234567890', '-']
const unitRows = [
	['m', 's', 'J', 'K', 'Pa', 'A', 'C', 'Hz', 'rad', 'l', '^'],
	['g', 'N', 'W', '°C', 'bar', 'V', 'Ω', 'F', '°', '%', '*'],
	[...prefixRows[0], 'Backspace', 'ArrowUp', '/'],
	[...prefixRows[1], 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
]
const stackedUnitRows = [numberRow, ...unitRows]

// Set up a keyboard with a numpad to the right.
const numberPad = [[...'789'], [...'456'], [...'123'], ['-', '0']]
const sideBySideUnitRows = unitRows.map((row, index) => [...row, ...numberPad[index]])

// Render the keyboard.
export function UnitKeyboard({ alphabetic = false, isKeyDisabled }: { alphabetic?: boolean, isKeyDisabled: (key: string) => boolean }) {
	const theme = useTheme()
	const sidePad = useMediaQuery(theme.breakpoints.up('sm'))
	const labels: Readonly<Record<string, string>> = {
		'^': useTextTranslation({ ...unitMessages, id: 'powerKey', source: 'Unit exponent' }),
		'*': useTextTranslation({ ...unitMessages, id: 'multiplyKey', source: 'Multiply units' }),
		'/': useTextTranslation({ ...unitMessages, id: 'divideKey', source: 'Divide units' }),
		ArrowUp: useTextTranslation({ ...unitMessages, id: 'upKey', source: 'Move to numerator' }),
		ArrowDown: useTextTranslation({ ...unitMessages, id: 'downKey', source: 'Move to denominator' }),
		Shift: useTextTranslation({ ...unitMessages, id: 'shiftKey', source: 'Shift' }),
	}
	const prefixLabel = useTextTranslation({ ...unitMessages, id: 'prefixKey', source: 'SI prefix' })
	if (alphabetic) return <TextKeyboard isKeyDisabled={isKeyDisabled} keyLabels={labels} />
	const rows = sidePad ? sideBySideUnitRows : stackedUnitRows
	return <Box sx={{
		'& button.UnitKeyboard-secondary:not(:disabled)': { bgcolor: 'secondary.main', color: 'secondary.contrastText' },
		'& button.UnitKeyboard-secondary:not(:disabled):hover': { bgcolor: 'secondary.dark' },
	}}>
		<VirtualKeyboardGrid columns={sidePad ? 28 : 11} halfKeyColumns={sidePad}>
			{rows.flatMap((row, rowIndex) => row.map(key => {
				const prefix = prefixRows[rowIndex - (sidePad ? 2 : 3)]?.includes(key)
				const symbol = /^[\p{L}°∘%]+$/u.test(key) && !key.startsWith('Arrow') && key !== 'Backspace'
				const alternate = ['*', '^', '/', '-'].includes(key) || /^\d$/.test(key)
				const wide = sidePad && (key === '-' || key === '0')
				return <VirtualKeyboardKey key={`${rowIndex}-${key}`} keyValue={key}
					aria-label={prefix ? `${prefixLabel} ${key}` : labels[key] ?? (symbol ? key : undefined)}
					disabled={isKeyDisabled(key)} tone={alternate ? 'secondary' : undefined}
					className={prefix ? 'UnitKeyboard-secondary' : undefined}
					style={{ gridRow: rowIndex + 1, gridColumnEnd: wide ? 'span 3' : sidePad ? 'span 2' : undefined }}>
					{symbol ? <KeyboardTextKeyIcon text={key} /> : <NumericKeyboardKeyIcon keyValue={key} />}
				</VirtualKeyboardKey>
			}))}
		</VirtualKeyboardGrid>
	</Box>
}
