import { useState } from 'react'
import { Box, useMediaQuery, useTheme } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { NumericKeyboardKeyIcon, VirtualKeyboardGrid, VirtualKeyboardKey } from '@step-wise/input-components'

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

// Set up a text keyboard.
const alphabetRows = [
	[...'1234567890', 'Backspace', '-'],
	[...'qwertyuiop', '%', '*'],
	[...'asdfghjkl', 'ArrowUp', '°', '^'],
	['Shift', ...'zxcvbnm', 'ArrowLeft', 'ArrowDown', 'ArrowRight', '/'],
]

// Define SVG for keyboard icons.
const operatorPaths: Readonly<Partial<Record<string, string>>> = {
	'*': 'M8 8l8 8m0-8l-8 8',
	'^': 'M8 12l4-4 4 4',
	'/': 'M8 20l8-16',
}
const shiftPath = 'M12 23H8c-1 0-1 0-1-1V12H2c-1 0-1 0 0-1l9-9c1-1 1-1 2 0l9 9c1 1 1 1 0 1h-5v10c0 1 0 1-1 1z'

// Render the keyboard.
export function UnitKeyboard({ alphabetic = false, isKeyDisabled }: { alphabetic?: boolean, isKeyDisabled: (key: string) => boolean }) {
	const [shifted, setShifted] = useState(false)
	const theme = useTheme()
	const wideScreen = useMediaQuery(theme.breakpoints.up('sm'))
	const sidePad = !alphabetic && wideScreen
	const labels: Readonly<Record<string, string>> = {
		'^': useTextTranslation({ ...unitMessages, id: 'powerKey', source: 'Unit exponent' }),
		'*': useTextTranslation({ ...unitMessages, id: 'multiplyKey', source: 'Multiply units' }),
		'/': useTextTranslation({ ...unitMessages, id: 'divideKey', source: 'Divide units' }),
		ArrowUp: useTextTranslation({ ...unitMessages, id: 'upKey', source: 'Move to numerator' }),
		ArrowDown: useTextTranslation({ ...unitMessages, id: 'downKey', source: 'Move to denominator' }),
		Shift: useTextTranslation({ ...unitMessages, id: 'shiftKey', source: 'Shift' }),
	}
	const prefixLabel = useTextTranslation({ ...unitMessages, id: 'prefixKey', source: 'SI prefix' })
	const rows = alphabetic ? alphabetRows : sidePad ? sideBySideUnitRows : stackedUnitRows
	const columns = alphabetic ? 25 : sidePad ? 28 : 11
	return <Box sx={{
		'& button.UnitKeyboard-secondary:not(:disabled)': { bgcolor: 'secondary.main', color: 'secondary.contrastText' },
		'& button.UnitKeyboard-secondary:not(:disabled):hover': { bgcolor: 'secondary.dark' },
		'& button.UnitKeyboard-alternate:disabled': { bgcolor: 'secondary.dark', color: 'secondary.light' },
	}}>
		<VirtualKeyboardGrid columns={columns} halfKeyColumns={alphabetic || sidePad}>
			{rows.flatMap((row, rowIndex) => row.map((original, keyIndex) => {
				const letter = alphabetic && /^[a-z]$/.test(original)
				const key = shifted && letter ? original.toUpperCase() : original
				const shiftKey = key === 'Shift'
				const operatorPath = operatorPaths[key]
				const prefix = !alphabetic && prefixRows[rowIndex - (sidePad ? 2 : 3)]?.includes(key)
				const symbol = /^[\p{L}°∘%]+$/u.test(key) && !shiftKey && !key.startsWith('Arrow') && key !== 'Backspace'
				const operator = alphabetic && operatorPath !== undefined
				const alternate = operatorPath !== undefined || key === '-' || /^\d$/.test(key)
				const wide = alphabetic && (shiftKey || key === 'Backspace' || key === '%') || sidePad && (key === '-' || key === '0')
				const gridColumnStart = operator ? 24 : alphabetic && rowIndex === 2 && keyIndex === 0 ? 2 : undefined
				const placement = {
					gridRow: rowIndex + 1,
					gridColumnStart,
					gridColumnEnd: wide ? 'span 3' : alphabetic || sidePad ? 'span 2' : undefined,
				}
				return <VirtualKeyboardKey
					key={`${rowIndex}-${original}`}
					keyValue={key}
					aria-label={prefix ? `${prefixLabel} ${key}` : labels[key] ?? (symbol ? key : undefined)}
					aria-pressed={shiftKey ? shifted : undefined} disabled={!shiftKey && isKeyDisabled(key)}
					className={alternate ? 'UnitKeyboard-secondary UnitKeyboard-alternate' : prefix ? 'UnitKeyboard-secondary' : undefined}
					style={placement}
					onClick={event => {
						if (shiftKey) {
							event.preventDefault()
							setShifted(current => !current)
						} else if (letter && shifted) {
							setShifted(false)
						}
					}}>
					<UnitKeyIcon keyValue={key} symbol={symbol} operatorPath={operatorPath} shifted={shifted} />
				</VirtualKeyboardKey>
			}))}
		</VirtualKeyboardGrid>
	</Box>
}

function UnitKeyIcon({ keyValue, symbol, operatorPath, shifted }: { keyValue: string, symbol: boolean, operatorPath: string | undefined, shifted: boolean }) {
	if (operatorPath || keyValue === 'Shift') {
		return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
			{operatorPath ? <path d={operatorPath} /> : <path d={shiftPath} transform="translate(3 3) scale(0.75)" fill={shifted ? 'currentColor' : 'none'} />}
		</svg>
	}
	if (symbol) {
		const single = keyValue.length === 1
		return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
			<text x="12" y={single ? '20' : '18.5'} textAnchor="middle" fontSize={single ? '23.1' : '17.6'} fontFamily="KaTeX_Main, serif">{keyValue}</text>
		</svg>
	}
	return <NumericKeyboardKeyIcon keyValue={keyValue} />
}
