import { useState } from 'react'

import type { KeyboardKeyLabels } from './keyLabels.ts'
import { KeyboardShiftIcon, KeyboardTextKeyIcon, NumericKeyboardKeyIcon } from './NumericKeyboardKeyIcon.tsx'
import { VirtualKeyboardGrid } from './VirtualKeyboardGrid.tsx'
import { VirtualKeyboardKey } from './VirtualKeyboardKey.tsx'

const compactRows = [
	[...'1234567890', 'Backspace', '-'],
	[...'qwertyuiop', '%', '*'],
	[...'asdfghjkl', 'ArrowUp', '°', '^'],
	['Shift', ...'zxcvbnm', 'ArrowLeft', 'ArrowDown', 'ArrowRight', '/'],
]
const operatorRows = [
	[...'1234567890', '.'],
	[...'qwertyuiop', 'Backspace'],
	[...'asdfghjkl', 'ArrowUp', '='],
	['Shift', ...'zxcvbnm', 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
	['(', ')', '^', '_', ' ', '+', '-', '*', '/'],
]
const wideKeys = ['Shift', 'Backspace', '%']
const rightColumnKeys = ['*', '^', '/']
const defaultLabels: KeyboardKeyLabels = {
	'*': 'Multiply', '/': 'Divide', '^': 'Power', '_': 'Subscript', '+': 'Plus', '=': 'Equals', '.': 'Decimal separator',
	'(': 'Open parenthesis', ')': 'Close parenthesis', ' ': 'Space', ArrowUp: 'Move caret up', ArrowDown: 'Move caret down', Shift: 'Shift',
}

export function TextKeyboard({ isKeyDisabled, keyLabels, layout = 'compact', decimal = '.' }: {
	isKeyDisabled: (key: string) => boolean
	keyLabels?: KeyboardKeyLabels
	layout?: 'compact' | 'withOperators'
	decimal?: string
}) {
	const [shifted, setShifted] = useState(false)
	const withOperators = layout === 'withOperators'
	const rows = withOperators ? operatorRows : compactRows
	return <VirtualKeyboardGrid columns={withOperators ? 23 : 25} halfKeyColumns>
		{rows.flatMap((row, rowIndex) => row.map((original, keyIndex) => {
			const letter = /^[a-z]$/.test(original)
			const key = shifted && letter ? original.toUpperCase() : original
			const shiftKey = key === 'Shift'
			const rightColumn = !withOperators && rightColumnKeys.includes(key)
			const span = key === ' ' ? 7 : key === '.' || wideKeys.includes(key) ? 3 : 2
			const alternate = withOperators
				? rowIndex === 0 || key === '=' || rowIndex === 4 && key !== ' '
				: rightColumn || key === '-' || /^\d$/.test(key)
			const placement = {
				gridRow: rowIndex + 1,
				gridColumnStart: rightColumn ? 24 : rowIndex === 2 && keyIndex === 0 ? 2 : undefined,
				gridColumnEnd: `span ${span}`,
			}
			return <VirtualKeyboardKey key={original} keyValue={key} style={placement}
				aria-label={keyLabels?.[key] ?? defaultLabels[key] ?? (letter || key === '%' || key === '°' ? key : undefined)}
				aria-pressed={shiftKey ? shifted : undefined} disabled={!shiftKey && isKeyDisabled(key)}
				tone={alternate ? 'secondary' : undefined}
				onClick={event => {
					if (shiftKey) {
						event.preventDefault()
						setShifted(current => !current)
					} else if (letter && shifted) setShifted(false)
				}}>
				{key !== ' ' && (shiftKey ? <KeyboardShiftIcon shifted={shifted} /> : letter || key === '%' || key === '°' ? <KeyboardTextKeyIcon text={key} /> : <NumericKeyboardKeyIcon keyValue={key === '.' ? decimal : key} />)}
			</VirtualKeyboardKey>
		}))}
	</VirtualKeyboardGrid>
}
