import { useState } from 'react'
import { Box } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { NumericKeyboardKeyIcon, VirtualKeyboardKey } from '@step-wise/input-components'

import { unitMessages } from './fieldDefinition.tsx'

const prefixRows = [['da', 'h', 'k', 'M', 'G', 'T', 'P', 'E'], ['d', 'c', 'm', 'μ', 'n', 'p', 'f', 'a']]
const unitRows = [
	[...'1234567890', '-'],
	['m', 's', 'J', 'K', 'Pa', 'A', 'C', 'Hz', 'rad', 'l', '^'],
	['g', 'N', 'W', '°C', 'bar', 'V', 'Ω', 'F', '°', '%', '*'],
	[...prefixRows[0], 'Backspace', 'ArrowUp', '/'],
	[...prefixRows[1], 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
]
const alphabetRows = [
	[...'qwertyuiop', 'Backspace', '^'],
	[...'asdfghjkl', 'ArrowUp', '*'],
	['Shift', ...'zxcvbnm', 'ArrowLeft', 'ArrowDown', 'ArrowRight', '/'],
]
const keyGlyphs: Readonly<Record<string, string>> = { '^': 'xⁿ', '*': '·', '/': '÷', ArrowUp: '↑', ArrowDown: '↓', Shift: '⇧' }

export function UnitKeyboard({ alphabetic = false, isKeyDisabled }: { alphabetic?: boolean, isKeyDisabled: (key: string) => boolean }) {
	const [shifted, setShifted] = useState(false)
	const labels: Readonly<Record<string, string>> = {
		'^': useTextTranslation({ ...unitMessages, id: 'powerKey', source: 'Unit exponent' }),
		'*': useTextTranslation({ ...unitMessages, id: 'multiplyKey', source: 'Multiply units' }),
		'/': useTextTranslation({ ...unitMessages, id: 'divideKey', source: 'Divide units' }),
		ArrowUp: useTextTranslation({ ...unitMessages, id: 'upKey', source: 'Move to numerator' }),
		ArrowDown: useTextTranslation({ ...unitMessages, id: 'downKey', source: 'Move to denominator' }),
		Shift: useTextTranslation({ ...unitMessages, id: 'shiftKey', source: 'Shift' }),
	}
	const prefixLabel = useTextTranslation({ ...unitMessages, id: 'prefixKey', source: 'SI prefix' })
	const rows = alphabetic ? alphabetRows : unitRows
	return <Box sx={{
		display: 'grid', gap: 1, maxWidth: 600, mx: 'auto',
		'& button.UnitKeyboard-prefix:not(:disabled)': { bgcolor: 'secondary.main', color: 'secondary.contrastText' },
		'& button.UnitKeyboard-prefix:not(:disabled):hover': { bgcolor: 'secondary.dark' },
	}}>
		{rows.map((row, rowIndex) => <Box key={rowIndex} sx={{ display: 'grid', gridTemplateColumns: `repeat(${alphabetic ? 12 : 11}, minmax(0, 1fr))`, gap: 1 }}>
			{row.map(original => {
				const key = alphabetic && shifted && /^[a-z]$/.test(original) ? original.toUpperCase() : original
				const shiftKey = key === 'Shift'
				const glyph = keyGlyphs[key]
				const prefix = !alphabetic && rowIndex >= 3 && prefixRows[rowIndex - 3].includes(key)
				const symbol = !glyph && /^[\p{L}°∘%]+$/u.test(key) && !key.startsWith('Arrow') && key !== 'Backspace'
				return <VirtualKeyboardKey key={original} keyValue={key} aria-label={prefix ? `${prefixLabel} ${key}` : labels[key] ?? (symbol ? key : undefined)}
					aria-pressed={shiftKey ? shifted : undefined} disabled={!shiftKey && isKeyDisabled(key)}
					className={prefix ? 'UnitKeyboard-prefix' : undefined}
					onClick={shiftKey ? event => {
						event.preventDefault()
						setShifted(current => !current)
					} : undefined}>
					{glyph || symbol && key.length > 1
						? <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><text x="12" y="18" textAnchor="middle" fontSize="16" fontFamily="KaTeX_Main, serif">{glyph ?? key}</text></svg>
						: <NumericKeyboardKeyIcon keyValue={key} />}
				</VirtualKeyboardKey>
			})}
		</Box>)}
	</Box>
}
