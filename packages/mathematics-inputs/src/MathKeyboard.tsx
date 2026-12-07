import { useState } from 'react'
import { Box } from '@mui/material'

import { useTextTranslation } from '@step-wise/i18n'
import { NumericKeyboardKeyIcon, VirtualKeyboardGrid, VirtualKeyboardKey } from '@step-wise/input-components'

import type { ResolvedMathNotation } from './notation.ts'

const mathKeys = [
	'1', '2', '3', '+', '-', 'sin(', 'asin(', 'sqrt(', 'root(', 'MathPi',
	'4', '5', '6', '*', '/', 'cos(', 'acos(', 'ln(', 'dot(', 'Euler',
	'7', '8', '9', '^', '_', 'tan(', 'atan(', 'log(', 'hat(', '±',
	'0', '.', '(', ')', ' ', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'Backspace',
]
const letterKeys = [...'qwertyuiopasdfghjklzxcvbnm', 'Shift', '(', ')', 'ArrowLeft', 'ArrowRight', 'Backspace']
const greekKeys = [...'αβγδεζηθικλμνξοπρστυφχψω', 'Shift', '(', ')', 'ArrowLeft', 'ArrowRight', 'Backspace']
const keySymbols: Record<string, string> = { '*': '×', '/': '÷', 'sqrt(': '√', 'root(': 'ⁿ√', 'dot(': 'ẋ', 'hat(': 'x̂', ' ': '␣', MathPi: 'π', Euler: 'e' }

export const mathMessages = { folder: ['packages', 'inputs'], catalog: 'mathematics', group: ['expression'], allowMissingProvider: true } as const

export function useMathKeyboardTabs(notation: ResolvedMathNotation, letters: boolean, greek: boolean, isKeyDisabled: (key: string) => boolean, decimal = '.') {
	const mathLabel = useTextTranslation({ ...mathMessages, id: 'mathKeyboard', source: 'Math' })
	const lettersLabel = useTextTranslation({ ...mathMessages, id: 'lettersKeyboard', source: 'Letters' })
	const greekLabel = useTextTranslation({ ...mathMessages, id: 'greekKeyboard', source: 'Greek' })
	return [
		{ id: 'math', label: mathLabel, icon: 'ƒ(x)', layout: <MathKeyboard keys={mathKeys} notation={notation} isKeyDisabled={isKeyDisabled} decimal={decimal} /> },
		...(letters ? [{ id: 'letters', label: lettersLabel, icon: 'abc', layout: <MathKeyboard keys={letterKeys} notation={notation} isKeyDisabled={isKeyDisabled} /> }] : []),
		...(greek ? [{ id: 'greek', label: greekLabel, icon: 'αβγ', layout: <MathKeyboard keys={greekKeys} notation={notation} isKeyDisabled={isKeyDisabled} /> }] : []),
	]
}

function MathKeyboard({ keys, notation, isKeyDisabled, decimal = '.' }: {
	keys: string[], notation: ResolvedMathNotation, isKeyDisabled: (key: string) => boolean, decimal?: string
}) {
	const [shift, setShift] = useState(false)
	return <Box sx={{ fontFamily: 'KaTeX_Main, serif', fontSize: '1.15rem' }}>
		<VirtualKeyboardGrid columns={10}>
			{keys.map(key => {
				if (key === 'Shift') return <VirtualKeyboardKey key={key} keyValue="Shift" aria-pressed={shift} onClick={event => {
					event.preventDefault()
					setShift(current => !current)
				}}>⇧</VirtualKeyboardKey>
				const letter = /^\p{L}$/u.test(key)
				return <MathKey key={key} value={shift && letter ? key.toUpperCase() : key} notation={notation} isKeyDisabled={isKeyDisabled}
					decimal={decimal} onPress={letter ? () => setShift(false) : undefined} />
			})}
		</VirtualKeyboardGrid>
	</Box>
}

function MathKey({ value, notation, isKeyDisabled, decimal, onPress }: {
	value: string, notation: ResolvedMathNotation, isKeyDisabled: (key: string) => boolean, decimal: string, onPress?: () => void
}) {
	const keyValue = value.endsWith('(') ? notation.hydrate(value) : value
	const label = keyValue.endsWith('(') ? keyValue.slice(0, -1) || '(' : value === '.' ? decimal ?? value : value
	return <VirtualKeyboardKey keyValue={keyValue} aria-label={value.length === 1 || value.startsWith('Arrow') || value === 'Backspace' ? undefined : keySymbols[value] ?? label}
		disabled={isKeyDisabled(keyValue)} onClick={onPress}>
		{value.startsWith('Arrow') || value === 'Backspace' || value === '-'
			? <NumericKeyboardKeyIcon keyValue={value} />
			: keySymbols[value] ?? label}
	</VirtualKeyboardKey>
}
