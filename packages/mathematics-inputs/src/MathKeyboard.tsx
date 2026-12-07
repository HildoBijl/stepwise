import { useState } from 'react'

import { useTextTranslation } from '@step-wise/i18n'
import { KeyboardShiftIcon, KeyboardTextKeyIcon, NumericKeyboardKeyIcon, TextKeyboard, VirtualKeyboardGrid, VirtualKeyboardKey } from '@step-wise/input-components'

import type { ResolvedMathNotation } from './notation.ts'

const mathRows = [
	['1', '2', '3', '+', '-', 'sin(', 'asin(', 'sqrt(', 'root(', 'MathPi'],
	['4', '5', '6', '*', '/', 'cos(', 'acos(', 'Log10', 'log(', 'Euler'],
	['7', '8', '9', '^', '_', 'tan(', 'atan(', '±', 'ArrowUp', 'Backspace'],
	['=', '0', '.', '(', ')', ' ', 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
]
const greekRows = [
	[...'αβγδεζηθι', 'Backspace'],
	[...'κλμνξοπρσ', 'ArrowUp'],
	['Shift', ...'τυφχψω', 'ArrowLeft', 'ArrowDown', 'ArrowRight'],
]
const keyLabels: Readonly<Partial<Record<string, string>>> = {
	'+': 'Plus', '-': 'Minus', '*': 'Multiply', '/': 'Divide', '^': 'Power', '_': 'Subscript',
	'=': 'Equals', '.': 'Decimal separator', '(': 'Open parenthesis', ')': 'Close parenthesis',
	'±': 'Plus or minus', ' ': 'Space', ArrowUp: 'Move caret up', ArrowDown: 'Move caret down',
	'sqrt(': 'Square root', 'root(': 'Indexed root', Log10: 'Base-10 logarithm', 'log(': 'Logarithm with editable base',
	MathPi: 'Pi', Euler: 'Euler’s number',
}

export const mathMessages = { folder: ['packages', 'inputs'], catalog: 'mathematics', group: ['expression'], allowMissingProvider: true } as const

export function useMathKeyboardTabs(notation: ResolvedMathNotation, algebra: boolean, greek: boolean, isKeyDisabled: (key: string) => boolean, decimal = '.') {
	const mathLabel = useTextTranslation({ ...mathMessages, id: 'mathKeyboard', source: 'Math' })
	const lettersLabel = useTextTranslation({ ...mathMessages, id: 'lettersKeyboard', source: 'Letters' })
	const greekLabel = useTextTranslation({ ...mathMessages, id: 'greekKeyboard', source: 'Greek' })
	return [
		{ id: 'math', label: mathLabel, icon: '2 + 3', layout: <MathKeyboard notation={notation} isKeyDisabled={isKeyDisabled} decimal={decimal} /> },
		...(algebra ? [{ id: 'letters', label: lettersLabel, icon: 'abc', layout: <TextKeyboard layout="withOperators" decimal={decimal} isKeyDisabled={isKeyDisabled} /> }] : []),
		...(greek ? [{ id: 'greek', label: greekLabel, icon: 'αβγ', layout: <GreekKeyboard isKeyDisabled={isKeyDisabled} /> }] : []),
	]
}

function MathKeyboard({ notation, isKeyDisabled, decimal }: {
	notation: ResolvedMathNotation, isKeyDisabled: (key: string) => boolean, decimal: string
}) {
	return <VirtualKeyboardGrid columns={10}>
		{mathRows.flatMap(row => row.map((key, column) => {
			const command = key.length > 1 && key.endsWith('(')
			const keyValue = command ? notation.hydrate(key) : key
			const symbol = command ? keyValue.slice(0, -1) : key === '.' ? decimal : key
			return <VirtualKeyboardKey key={key} keyValue={keyValue} disabled={isKeyDisabled(keyValue)}
				tone={column < 3 ? 'secondary' : undefined} aria-label={keyLabels[key] ?? (command ? symbol : undefined)}
				style={key === ' ' ? { gridColumn: 'span 2' } : undefined}>
				{key !== ' ' && <MathKeyIcon keyValue={key} symbol={symbol} />}
			</VirtualKeyboardKey>
		}))}
	</VirtualKeyboardGrid>
}

function MathKeyIcon({ keyValue, symbol }: { keyValue: string, symbol: string }) {
	if (keyValue === 'Euler') return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
		<text x="12" y="19.4" textAnchor="middle" fontSize="21" fontFamily="KaTeX_Math, serif" fontStyle="italic">e</text>
	</svg>
	if (keyValue === 'sqrt(' || keyValue === 'root(') return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
		<path d="M2 14l3-2 4 8 7-16h7" fill="none" stroke="currentColor" strokeWidth="1.6" />
		{keyValue === 'root(' && <text x="7" y="9" textAnchor="middle" fontSize="10" fontFamily="KaTeX_Math, serif" fontStyle="italic">n</text>}
	</svg>
	if (keyValue === 'MathPi') return <NumericKeyboardKeyIcon keyValue="π" />
	if (keyValue === 'Log10') return <KeyboardTextKeyIcon text="log" />
	if (keyValue === 'log(') return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
		<text x="0" y="17" fontSize="16" fontFamily="KaTeX_Main, serif">log<tspan dy="4" fontSize="10" fontFamily="KaTeX_Math, serif" fontStyle="italic">n</tspan></text>
	</svg>
	return symbol === keyValue || symbol.length === 1 ? <NumericKeyboardKeyIcon keyValue={symbol} /> : <KeyboardTextKeyIcon text={symbol} />
}

function GreekKeyboard({ isKeyDisabled }: { isKeyDisabled: (key: string) => boolean }) {
	const [shifted, setShifted] = useState(false)
	return <VirtualKeyboardGrid columns={11}>
		{greekRows.flatMap((row, rowIndex) => row.map(key => {
			const gridRow = rowIndex + 1
			if (key === 'Shift') return <VirtualKeyboardKey key={key} keyValue={key} aria-label="Shift" aria-pressed={shifted}
				style={{ gridRow, gridColumn: '1 / span 2' }}
				onClick={event => {
					event.preventDefault()
					setShifted(current => !current)
				}}><KeyboardShiftIcon shifted={shifted} /></VirtualKeyboardKey>
			const letter = /^\p{L}$/u.test(key)
			const value = shifted && letter ? key.toUpperCase() : key
			return <VirtualKeyboardKey key={key} keyValue={value} aria-label={keyLabels[key] ?? (letter ? value : undefined)}
				style={{ gridRow, gridColumn: key === 'Backspace' ? '10 / span 2' : undefined }}
				disabled={isKeyDisabled(value)} onClick={letter ? () => setShifted(false) : undefined}>
				<NumericKeyboardKeyIcon keyValue={value} />
			</VirtualKeyboardKey>
		}))}
	</VirtualKeyboardGrid>
}
