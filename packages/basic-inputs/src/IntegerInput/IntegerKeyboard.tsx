import { VirtualKeyboardKey } from '@step-wise/input-components'

import { useIntegerInputText } from './messages.tsx'

export function IntegerKeyboard({ positive }: { positive: boolean }) {
	const minus = useIntegerInputText('minusKey', 'Toggle minus sign')
	const left = useIntegerInputText('leftKey', 'Move caret left')
	const right = useIntegerInputText('rightKey', 'Move caret right')
	const backspace = useIntegerInputText('backspaceKey', 'Backspace')

	return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
		{['1', '2', '3', '4', '5'].map(digit => <VirtualKeyboardKey key={digit} keyValue={digit}>{digit}</VirtualKeyboardKey>)}
		<VirtualKeyboardKey keyValue="-" aria-label={minus} disabled={positive}>−</VirtualKeyboardKey>
		<VirtualKeyboardKey keyValue="Backspace" aria-label={backspace}>⌫</VirtualKeyboardKey>
		{['6', '7', '8', '9', '0'].map(digit => <VirtualKeyboardKey key={digit} keyValue={digit}>{digit}</VirtualKeyboardKey>)}
		<VirtualKeyboardKey keyValue="ArrowLeft" aria-label={left}>←</VirtualKeyboardKey>
		<VirtualKeyboardKey keyValue="ArrowRight" aria-label={right}>→</VirtualKeyboardKey>
	</div>
}
